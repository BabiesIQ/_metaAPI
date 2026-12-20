import type { ReactNode } from "react";
import { Check, Sparkles } from "lucide-react";
import { useTranslation } from "react-i18next";
import { UiCopy } from "@/components/UiCopy";
import { Button } from "@/components/ui/button";

export function MusicProPlan({ price, children }: { price: number; children: ReactNode }) {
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
        {["Priority HLS playback on supported tracks", "Higher request limits"].map((feature) => (
          <li key={feature} className="flex items-start gap-2.5">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <UiCopy>{feature}</UiCopy>
          </li>
        ))}
      </ul>
      {children}
    </article>
  );
}

export function MusicCheckoutPaused() {
  return (
    <Button type="button" variant="outline" className="w-full" disabled>
      <UiCopy>{"Purchases are paused"}</UiCopy>
    </Button>
  );
}
