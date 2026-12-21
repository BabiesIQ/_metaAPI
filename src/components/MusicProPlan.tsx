import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Check, Sparkles, Zap } from "lucide-react";
import { useTranslation } from "react-i18next";
import { UiCopy } from "@/components/UiCopy";
import { Button } from "@/components/ui/button";
import { useMusicPlans } from "@/hooks/useMusicPlans";

const freeFeatures = [
  "Search, song & video endpoints",
  "Downloads and CDN-backed delivery",
  "30+ equalizer presets",
  "1 active API key",
];

function RequestsPerAccount({ limit }: { limit: number }) {
  const { i18n } = useTranslation();
  return limit === -1 ? (
    <UiCopy>{"Unlimited daily requests"}</UiCopy>
  ) : (
    <span>{new Intl.NumberFormat(i18n.language).format(limit)} <UiCopy>{"daily requests per account"}</UiCopy></span>
  );
}

export function MusicProPlan({ price, dailyLimit, children }: { price: number; dailyLimit: number; children: ReactNode }) {
  const { t } = useTranslation();

  return (
    <article className="flex flex-col rounded-3xl border border-primary/30 bg-card p-6 shadow-sm sm:p-8">
      <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Sparkles className="h-5 w-5" aria-hidden="true" />
      </div>
      <h2 className="font-display text-lg font-semibold">Music Pro</h2>
      <p className="mt-4 flex items-baseline gap-2">
        <span className="font-display text-4xl font-semibold">₹{price}</span>
        <span className="text-sm text-muted-foreground">{t("pricing.per_month")}</span>
      </p>
      <ul className="my-6 flex-1 space-y-3 text-sm text-muted-foreground">
        <li className="flex items-start gap-2.5">
          <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <RequestsPerAccount limit={dailyLimit} />
        </li>
        <li className="flex items-start gap-2.5">
          <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <div>
            <span className="font-medium text-foreground"><UiCopy>{"Under 1 second API response target"}</UiCopy></span>
            <span className="mt-0.5 block text-xs"><UiCopy>{"Coming with HLS on supported tracks"}</UiCopy></span>
          </div>
        </li>
      </ul>
      {children}
    </article>
  );
}

export function MusicPricingCards() {
  const { t } = useTranslation();
  const { freeLimit, proLimit, proPrice, checkoutEnabled } = useMusicPlans();

  return (
    <div className="mx-auto grid max-w-3xl gap-5 text-start sm:grid-cols-2">
      <article className="flex flex-col rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Zap className="h-5 w-5" aria-hidden="true" />
        </div>
        <h2 className="font-display text-lg font-semibold">{t("pricing.free_plan")}</h2>
        <p className="mt-4 flex items-baseline gap-2">
          <span className="font-display text-4xl font-semibold">₹0</span>
          <span className="text-sm text-muted-foreground">{t("pricing.per_month")}</span>
        </p>
        <ul className="my-6 flex-1 space-y-3 text-sm text-muted-foreground">
          <li className="flex items-start gap-2.5">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <RequestsPerAccount limit={freeLimit} />
          </li>
          {freeFeatures.map((feature) => (
            <li key={feature} className="flex items-start gap-2.5">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <UiCopy>{feature}</UiCopy>
            </li>
          ))}
        </ul>
        <Button asChild className="w-full">
          <Link to="/signup" data-ocid="pricing.free_signup">{t("hero.cta_primary")}</Link>
        </Button>
      </article>
      <MusicProPlan price={proPrice} dailyLimit={proLimit}>
        {checkoutEnabled ? (
          <Button asChild className="w-full">
            <Link to="/panel/billing">{t("pricing.upgrade")}</Link>
          </Button>
        ) : <MusicCheckoutPaused />}
      </MusicProPlan>
    </div>
  );
}

export function MusicCheckoutPaused() {
  return (
    <Button type="button" variant="outline" className="w-full" disabled>
      <UiCopy>{"Purchases are paused"}</UiCopy>
    </Button>
  );
}
