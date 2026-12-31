import { UiCopy } from "@/components/UiCopy";
import { MetaIcon } from "@/components/MetaIcon";
import { DashboardLayout } from "@/components/DashboardLayout";
import { PageTransition } from "@/components/PageTransition";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { PaymentResultModal } from "@/components/PaymentResultModal";
import { InvoiceExportModal } from "@/components/InvoiceExportModal";
import { MusicCheckoutPaused, MusicProPlan } from "@/components/MusicProPlan";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { useMusicPlans } from "@/hooks/useMusicPlans";
import { getInvoices } from "@/lib/api";
import { createOrder, verifyPayment, getSubscriptions, type SubscriptionEntry } from "@/lib/payment-api";
import type { Invoice } from "@/types/index";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Crown, Clock, Loader2, FileText, Download, ChevronDown, ChevronUp
} from "lucide-react";
import { motion } from "motion/react";
import { useState, useCallback } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";

declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => RazorpayInstance;
  }
}
interface RazorpayOptions {
  key: string; amount: number; currency: string; name: string;
  description: string; order_id: string; theme?: { color?: string };
  prefill?: { email?: string; name?: string };
  handler?: (res: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => void;
  modal?: { ondismiss?: () => void };
}
interface RazorpayInstance { open(): void; }

const PLAN_LABEL: Record<string, string> = {
  free: "Free", pro: "Pro", pro_plus: "Music Pro", business: "Business",
};

const STATUS_COLORS: Record<string, string> = {
  paid: "bg-emerald-100 text-emerald-700", pending: "bg-yellow-100 text-yellow-700",
  failed: "bg-red-100 text-red-700",
};

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) { resolve(true); return; }
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.head.appendChild(s);
  });
}

export default function BillingPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const qc = useQueryClient();
  const { proPrice, proLimit, checkoutEnabled } = useMusicPlans();
  const [paying, setPaying] = useState(false);
  const [resultModal, setResultModal] = useState<{
    open: boolean; type: "success" | "failure"; plan?: string; months?: number; amount?: number;
  }>({ open: false, type: "success" });
  const [invoiceModal, setInvoiceModal] = useState<Invoice | null>(null);
  const [showAllInvoices, setShowAllInvoices] = useState(false);

  const currentPlan = user?.plan?.code ?? "free";
  const userEmail = user?.user?.email ?? "";
  const userName = [user?.user?.first_name, user?.user?.last_name].filter(Boolean).join(" ");

  const { data: subsData } = useQuery({ queryKey: ["subscriptions"], queryFn: getSubscriptions });
  const subscriptions: SubscriptionEntry[] = subsData?.data?.subscriptions ?? [];
  const futureSubs = subscriptions.filter(s => new Date(s.end_at) > new Date()).slice(0, 5);

  const { data: invoicesData } = useQuery({ queryKey: ["invoices"], queryFn: getInvoices });
  const invoices: Invoice[] = invoicesData?.data ?? [];
  const visibleInvoices = showAllInvoices ? invoices : invoices.slice(0, 3);

  const handleBuy = useCallback(async () => {
    if (!checkoutEnabled || paying) return;
    const planCode = "pro_plus";
    setPaying(true);

    const loaded = await loadRazorpayScript();
    if (!loaded) { toast.error("Could not load payment gateway."); setPaying(false); return; }

    const res = await createOrder(planCode, 1);
    if (!res.success || !res.data) { toast.error(res.error ?? "Could not create order"); setPaying(false); return; }

    const { order_id, amount, currency, key_id, plan_name, months, payment_link_url } = res.data;

    if (amount !== proPrice || currency !== "INR" || months !== 1) {
      setPaying(false);
      toast.error("This offer has changed. Refresh billing before paying.");
      return;
    }

    // Partner proxy flow — open Razorpay's hosted payment page (no domain mismatch)
    if (payment_link_url) {
      setPaying(false);
      window.open(payment_link_url, "_blank", "noopener,noreferrer");
      toast.info("Payment page opened in a new tab. Come back once payment is complete.");
      return;
    }

    // Main site fast flow — embedded one-click checkout

    const rzp = new window.Razorpay({
      key: key_id, amount: Math.round(amount * 100), currency,
      name: "BabiesIQ",
      description: `${plan_name} — ${months} month${months > 1 ? "s" : ""}`,
      order_id,
      theme: { color: "#7c3aed" },
      prefill: { email: userEmail, name: userName },
      handler: async ({ razorpay_order_id, razorpay_payment_id, razorpay_signature }) => {
        const vRes = await verifyPayment({ razorpay_order_id, razorpay_payment_id, razorpay_signature });
        setPaying(false);
        if (vRes.success) {
          qc.invalidateQueries({ queryKey: ["me"] });
          qc.invalidateQueries({ queryKey: ["usage"] });
          qc.invalidateQueries({ queryKey: ["usage-stats"] });
          qc.invalidateQueries({ queryKey: ["subscriptions"] });
          qc.invalidateQueries({ queryKey: ["invoices"] });
          setResultModal({ open: true, type: "success", plan: planCode, months, amount });
        } else {
          setResultModal({ open: true, type: "failure" });
        }
      },
      modal: { ondismiss: () => { setPaying(false); toast.info("Payment cancelled"); } },
    });
    rzp.open();
  }, [checkoutEnabled, proPrice, paying, userEmail, userName, qc]);

  const closeResult = () => {
    setResultModal(r => ({ ...r, open: false }));
    if (resultModal.type === "success") qc.invalidateQueries({ queryKey: ["me"] });
  };

  return (
    <ProtectedRoute>
      <DashboardLayout>
        <PageTransition>
          <div className="max-w-5xl mx-auto py-4 sm:py-8 space-y-6">

            {/* Header */}
            <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="text-center">
              <p className="text-xs font-mono text-primary uppercase tracking-widest mb-2">{t("billing.subscription")}</p>
              <h1 className="text-3xl font-semibold text-foreground font-display mb-2 flex flex-wrap items-center gap-3 tracking-tight justify-center"><MetaIcon name="billing" size={44} />{t("billing.subscription")}</h1>
            </motion.div>

            {/* Current plan banner */}
            {currentPlan !== "free" && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                className="flex items-center gap-3 p-4 rounded-xl bg-primary/5 border border-primary/20">
                <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Crown className="w-4 h-4 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold">{t("billing.current_plan")}: <span className="text-primary">{PLAN_LABEL[currentPlan] ?? currentPlan}</span></p>
                  {futureSubs.length > 0 && (
                    <p className="text-xs text-muted-foreground mt-0.5"><UiCopy>{"Active until"}</UiCopy>{" "}{new Date(futureSubs[futureSubs.length - 1].end_at).toLocaleDateString()}
                      {futureSubs.length > 1 && ` · ${futureSubs.length} subscriptions queued`}
                    </p>
                  )}
                </div>
                <Badge variant="outline" className="text-xs border-primary/30 text-primary">{t("billing.active")}</Badge>
              </motion.div>
            )}

            {/* Queued subscriptions */}
            {futureSubs.length > 1 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/20">
                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-amber-400">{t("billing.queue_title")}</p>
                    <div className="mt-2 space-y-1">
                      {futureSubs.map((s, i) => (
                        <div key={i} className="flex items-center gap-2 text-xs">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                          <span className="text-muted-foreground capitalize">{PLAN_LABEL[s.plan] ?? s.plan}</span>
                          <span className="text-muted-foreground/60">→</span>
                          <span className="text-muted-foreground">{new Date(s.start_at).toLocaleDateString()} – {new Date(s.end_at).toLocaleDateString()}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            <div className="mx-auto max-w-md">
              <MusicProPlan price={proPrice} dailyLimit={proLimit}>
                {!checkoutEnabled ? <MusicCheckoutPaused /> : ["pro_plus", "business", "admin"].includes(currentPlan) ? (
                  <Button variant="outline" className="w-full" disabled>{t("billing.current_plan")}</Button>
                ) : (
                  <Button type="button" onClick={handleBuy} disabled={paying} className="w-full">
                    {paying && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
                    {t("pricing.upgrade")}
                  </Button>
                )}
              </MusicProPlan>
            </div>

            {/* ── Payment History ─────────────────────────────────────────── */}
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-foreground font-display">{t("billing.payment_history")}</h2>
                  <p className="text-xs text-muted-foreground mt-0.5">{invoices.length}{" "}<UiCopy>{"invoice"}</UiCopy>{invoices.length !== 1 ? "s" : ""}{" "}<UiCopy>{"total"}</UiCopy></p>
                </div>
              </div>

              {invoices.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 bg-card border border-border rounded-2xl text-center">
                  <FileText className="w-10 h-10 text-muted-foreground/30 mb-3" />
                  <p className="text-sm text-muted-foreground">{t("billing.no_payments")}</p>
                  <p className="text-xs text-muted-foreground/60 mt-1"><UiCopy>{"Your invoices will appear here after your first purchase."}</UiCopy></p>
                </div>
              ) : (
                <>
                  <div className="bg-card border border-border rounded-2xl overflow-hidden">
                    {/* Table header */}
                    <div className="grid grid-cols-5 gap-4 px-5 py-3 border-b border-border bg-muted/20">
                      {[t("billing.col_invoice"), t("billing.col_plan"), t("billing.col_duration"), t("billing.col_amount"), t("billing.col_actions")].map((h) => (
                        <div key={h} className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{h}</div>
                      ))}
                    </div>

                    {/* Rows */}
                    {visibleInvoices.map((inv, i) => (
                      <motion.div key={inv.id}
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                        className="grid grid-cols-5 gap-4 items-center px-5 py-4 border-b border-border/50 last:border-0 hover:bg-muted/10 transition-colors">
                        {/* Invoice # */}
                        <div>
                          <p className="text-sm font-medium text-foreground">{inv.invoice_no}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {new Date(inv.created_at).toLocaleDateString("en-IN", { year: "numeric", month: "short", day: "numeric" })}
                          </p>
                        </div>
                        {/* Plan */}
                        <div>
                          <span className="text-sm font-medium capitalize">{PLAN_LABEL[inv.plan] ?? inv.plan}</span>
                        </div>
                        {/* Duration */}
                        <div>
                          <span className="text-sm text-muted-foreground">{inv.months}{" "}<UiCopy>{"month"}</UiCopy>{inv.months > 1 ? "s" : ""}</span>
                        </div>
                        {/* Amount */}
                        <div>
                          <p className="text-sm font-semibold text-foreground">₹{Number(inv.amount).toFixed(2)}</p>
                          <span className={cn("text-[10px] px-1.5 py-0.5 rounded-full font-medium capitalize", STATUS_COLORS[inv.status] ?? "bg-gray-100 text-gray-600")}>
                            {inv.status}
                          </span>
                        </div>
                        {/* Actions */}
                        <div>
                          <button
                            onClick={() => setInvoiceModal(inv)}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-xs font-medium hover:bg-muted hover:border-primary/30 hover:text-primary transition-all"
                          >
                            <Download className="w-3.5 h-3.5" />
                            {t("billing.receipt")}
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  {/* Show more / less */}
                  {invoices.length > 3 && (
                    <button
                      onClick={() => setShowAllInvoices(v => !v)}
                      className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors mx-auto"
                    >
                      {showAllInvoices ? <><ChevronUp className="w-3.5 h-3.5" /> {t("billing.show_less")}</> : <><ChevronDown className="w-3.5 h-3.5" /> {t("billing.show_all", { count: invoices.length })}</>}
                    </button>
                  )}
                </>
              )}
            </motion.div>

          </div>
        </PageTransition>
      </DashboardLayout>

      {/* Payment result popup */}
      <PaymentResultModal
        open={resultModal.open} type={resultModal.type}
        plan={resultModal.plan} months={resultModal.months} amount={resultModal.amount}
        onClose={closeResult}
        onRetry={resultModal.type === "failure" && checkoutEnabled ? () => {
          setResultModal(r => ({ ...r, open: false }));
          void handleBuy();
        } : undefined}
      />

      {/* Invoice PDF export */}
      <InvoiceExportModal
        open={!!invoiceModal} invoice={invoiceModal}
        userEmail={userEmail} userName={userName}
        onClose={() => setInvoiceModal(null)}
      />
    </ProtectedRoute>
  );
}

export { BillingPage };

