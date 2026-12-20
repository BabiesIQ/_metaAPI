import { Layout } from "@/components/Layout";
import { MusicCheckoutPaused, MusicProPlan } from "@/components/MusicProPlan";
import { UiCopy } from "@/components/UiCopy";
import { Button } from "@/components/ui/button";
import { useMusicPlans } from "@/hooks/useMusicPlans";
import { usePageSeo } from "@/lib/seo";
import { Link } from "@tanstack/react-router";
import { Check, Zap } from "lucide-react";
import { motion } from "motion/react";
import { useTranslation } from "react-i18next";

const freeFeatures = [
  "Search, song & video endpoints",
  "Downloads and CDN-backed delivery",
  "30+ equalizer presets",
  "1 active API key",
];

export function PricingPage() {
  const { t, i18n } = useTranslation();
  const { freeLimit, proPrice, checkoutEnabled } = useMusicPlans();
  const dailyLimit = new Intl.NumberFormat(i18n.language).format(freeLimit);
  usePageSeo({
    title: "BabiesIQ Music API Pricing | Get a Free API Key",
    description: "Use the free BabiesIQ Music API for search, streaming and downloads. Explore the upcoming Music Pro plan.",
    path: "/pricing",
  });

  return (
    <Layout>
      <section className="relative overflow-hidden bg-background pb-16 pt-20 sm:pt-24" data-ocid="pricing.page">
        <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-0 h-80 w-[min(100%,700px)] -translate-x-1/2 rounded-full bg-primary/10 blur-[100px]" />
        <div className="container relative mx-auto px-4">
          <motion.div
            className="mx-auto mb-10 max-w-xl text-center"
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="font-display text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
              <UiCopy>{"Music API plans"}</UiCopy>
            </h1>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              <UiCopy>{"Get a free API key for your app, bot, or website."}</UiCopy>
            </p>
          </motion.div>

          <div className="mx-auto grid max-w-3xl gap-5 sm:grid-cols-2">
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
                  <span>{dailyLimit} <UiCopy>{"requests per day"}</UiCopy></span>
                </li>
                {freeFeatures.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <UiCopy>{feature}</UiCopy>
                  </li>
                ))}
              </ul>
              <Button asChild className="w-full">
                <Link to="/signup" data-ocid="pricing.free_signup">
                  {t("hero.cta_primary")}
                </Link>
              </Button>
            </article>

            <MusicProPlan price={proPrice}>
              {checkoutEnabled ? (
                <Button asChild className="w-full">
                  <Link to="/panel/billing">{t("pricing.upgrade")}</Link>
                </Button>
              ) : <MusicCheckoutPaused />}
            </MusicProPlan>
          </div>

          <p className="mt-8 text-center text-sm text-muted-foreground">
            <Link to="/docs" className="text-primary underline-offset-4 hover:underline">
              {t("hero.cta_secondary")}
            </Link>
          </p>
        </div>
      </section>
    </Layout>
  );
}
