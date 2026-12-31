import { Layout } from "@/components/Layout";
import { MusicPricingCards } from "@/components/MusicProPlan";
import { UiCopy } from "@/components/UiCopy";
import { usePageSeo } from "@/lib/seo";
import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { useTranslation } from "react-i18next";

export function PricingPage() {
  const { t } = useTranslation();
  usePageSeo({
    title: "BabiesIQ Music API Pricing | Get a Free API Key",
    description: "Use the free BabiesIQ Music API for search, streaming and downloads. Compare 2,000 free daily requests with 5,000 on Music Pro.",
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
              <UiCopy>{"Daily quotas are shared across your API keys and reset at midnight IST."}</UiCopy>
            </p>
          </motion.div>

          <MusicPricingCards />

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
