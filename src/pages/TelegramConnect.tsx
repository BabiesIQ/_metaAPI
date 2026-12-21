import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { CheckCircle, XCircle, Loader2, Send } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useAuth } from "@/hooks/useAuth";
import { checkTelegramToken, linkTelegramAuth } from "@/lib/api";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { UiCopy } from "@/components/UiCopy";
import { clearPendingTelegramConnect, isTelegramConnectToken, savePendingTelegramConnect } from "@/lib/telegramConnect";

type Stage = "loading" | "confirm" | "success" | "error" | "expired";

export function TelegramConnectPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user, isLoading: authLoading } = useAuth();
  const token = new URLSearchParams(window.location.search).get("token");
  const [account, setAccount] = useState<{ id: number; name?: string; username?: string } | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [stage, setStage] = useState<Stage>("loading");
  const [errorMsg, setErrorMsg] = useState("");
  const [botUrl, setBotUrl] = useState("https://t.me/BabiesIQBot");
  const [countdown, setCountdown] = useState(4);

  useEffect(() => {
    if (authLoading) return;
    if (!isTelegramConnectToken(token)) {
      setStage("expired");
      return;
    }
    if (!user) {
      savePendingTelegramConnect(token);
      void navigate({ to: "/signin", replace: true });
      return;
    }
    clearPendingTelegramConnect();
    let cancelled = false;
    setStage("loading");
    checkTelegramToken(token).then(({ data }) => {
      if (cancelled) return;
      if (data?.status !== "ok" || !data.telegram_id) {
        setStage("expired");
        return;
      }
      setAccount({ id: data.telegram_id, name: data.tg_name, username: data.tg_username });
      setStage("confirm");
    }).catch(() => {
      if (!cancelled) setStage("error");
    });
    return () => { cancelled = true; };
  }, [authLoading, navigate, token, user]);

  async function confirmConnection() {
    if (!isTelegramConnectToken(token) || stage !== "confirm" || connecting) return;
    setConnecting(true);
    try {
      const result = await linkTelegramAuth(token);
      if (result.data?.status !== "connected") {
        setErrorMsg(result.error ?? "");
        setStage("error");
        return;
      }
      if (result.data.bot_url) setBotUrl(result.data.bot_url);
      setStage("success");
    } catch {
      setStage("error");
    } finally {
      setConnecting(false);
    }
  }

  useEffect(() => {
    if (stage !== "success") return;
    const interval = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) {
          clearInterval(interval);
          (window.top || window).location.href = botUrl;
          return 0;
        }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [stage, botUrl]);

  return (
    <div className="flex min-h-svh items-start justify-center bg-background px-4 pb-40 pt-8 sm:items-center sm:py-16">
      <AnimatePresence mode="wait">
        {stage === "loading" && (
          <motion.div
            key="loading"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="flex flex-col items-center gap-4 text-center max-w-sm"
          >
            <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center shadow-elevated">
              <Send className="w-8 h-8 text-white" />
            </div>
            <Loader2 className="w-6 h-6 text-primary animate-spin mt-2" />
            <div>
              <h2 className="text-lg font-display font-semibold text-foreground">
                {t("telegram.connecting")}
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                {t("telegram.verifying")}
              </p>
            </div>
          </motion.div>
        )}

        {stage === "confirm" && account && (
          <motion.div
            key="confirm"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-sm space-y-5 rounded-3xl border border-border bg-card p-6 shadow-lg sm:p-8"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Send className="size-6" aria-hidden="true" />
            </div>
            <div className="space-y-2">
              <h1 className="font-display text-2xl font-semibold"><UiCopy>Connect Music API to Telegram</UiCopy></h1>
              <p className="text-sm text-muted-foreground"><UiCopy>Confirm that this Telegram account belongs to you. It will be able to manage your Music API keys and account.</UiCopy></p>
            </div>
            <div className="rounded-xl border border-border bg-muted/40 p-3 text-sm">
              {account.name && <p className="font-medium">{account.name}</p>}
              {account.username && <p>@{account.username}</p>}
              <p className="text-muted-foreground"><UiCopy>Telegram ID</UiCopy> <span className="font-medium text-foreground">{account.id}</span></p>
            </div>
            <Button type="button" className="w-full" disabled={connecting} onClick={confirmConnection}>
              {connecting ? t("telegram.verifying") : <UiCopy>Confirm Telegram account</UiCopy>}
            </Button>
          </motion.div>
        )}

        {stage === "success" && (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={{ type: "spring", stiffness: 280, damping: 22 }}
            className="flex flex-col items-center gap-6 text-center max-w-sm w-full"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 20, delay: 0.1 }}
              className="w-20 h-20 rounded-full bg-emerald-500/10 flex items-center justify-center"
            >
              <CheckCircle className="w-10 h-10 text-emerald-500" />
            </motion.div>

            <div>
              <h1 className="text-2xl font-display font-bold text-foreground">
                {t("telegram.linked_title")}
              </h1>
              <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
                {t("telegram.linked_to")}{" "}
                <span className="text-foreground font-medium">BabiesIQ</span>.
              </p>
            </div>

            <div className="w-full rounded-xl border border-border bg-card p-4">
              <p className="text-sm text-muted-foreground">
                {t("telegram.redirect_prefix")}{" "}
                <span className="font-semibold text-foreground">{countdown}</span>{" "}
                {t("telegram.seconds")}…
              </p>
            </div>

            <a
              href={botUrl}
              target="_top"
              className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl gradient-primary text-white font-semibold text-sm shadow-elevated hover:opacity-90 transition-opacity"
            >
              <Send className="w-4 h-4" />
              {t("telegram.open_bot_now")}
            </a>
          </motion.div>
        )}

        {(stage === "error" || stage === "expired") && (
          <motion.div
            key="error"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            className="flex flex-col items-center gap-6 text-center max-w-sm w-full"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 20, delay: 0.1 }}
              className="w-20 h-20 rounded-full bg-destructive/10 flex items-center justify-center"
            >
              <XCircle className="w-10 h-10 text-destructive" />
            </motion.div>

            <div>
              <h1 className="text-2xl font-display font-bold text-foreground">
                {stage === "expired" ? t("telegram.link_expired") : t("telegram.connection_failed")}
              </h1>
              <p className="text-muted-foreground mt-2 text-sm leading-relaxed">{errorMsg}</p>
            </div>

            <div className="w-full rounded-xl border border-border bg-card p-4">
              <p className="text-sm text-muted-foreground">
                <UiCopy>For a fresh sign-in link, open the BabiesIQ bot and choose Music API.</UiCopy>
              </p>
            </div>

            <a
              href={botUrl}
              target="_top"
              className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-border bg-card text-foreground font-medium text-sm hover:border-primary/40 transition-colors"
            >
              <Send className="w-4 h-4" />
              {t("telegram.open_bot")}
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
