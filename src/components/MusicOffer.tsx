import { Link } from "@tanstack/react-router";
import { UiCopy } from "@/components/UiCopy";
import { Button } from "@/components/ui/button";
import { MetaIcon } from "@/components/MetaIcon";

export function MusicOffer({ freeLimit, proPrice }: { freeLimit?: number; proPrice: number }) {
  return (
    <section className="mx-auto max-w-4xl px-4 py-14 sm:py-20" data-ocid="pricing.simple.page">
      <div className="mb-8 space-y-3">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl"><UiCopy>{"Music API pricing"}</UiCopy></h1>
        <p className="max-w-xl text-muted-foreground"><UiCopy>{"Build with search, streaming and downloads. Upgrade when you need more requests and priority playback."}</UiCopy></p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <article className="flex flex-col gap-4 rounded-2xl border bg-card p-6">
          <MetaIcon name="free" size={40} />
          <div>
            <h2 className="text-xl font-semibold"><UiCopy>{"Free"}</UiCopy></h2>
            <p className="mt-2 text-3xl font-semibold">₹0</p>
          </div>
          <ul className="flex-1 space-y-2 text-sm text-muted-foreground">
            <li><UiCopy>{"15 requests per minute"}</UiCopy></li>
            {freeLimit && freeLimit > 0 ? <li>{freeLimit.toLocaleString()} <UiCopy>{"requests per day"}</UiCopy></li> : null}
            <li><UiCopy>{"Search, downloads and CDN delivery"}</UiCopy></li>
            <li><UiCopy>{"Uncached tracks can take longer to prepare"}</UiCopy></li>
          </ul>
          <Button asChild variant="outline"><Link to="/signup"><UiCopy>{"Get a free API key"}</UiCopy></Link></Button>
        </article>
        <article className="flex flex-col gap-4 rounded-2xl border border-primary/50 bg-card p-6">
          <MetaIcon name="pro_plus" size={40} />
          <div>
            <h2 className="text-xl font-semibold"><UiCopy>{"Music Pro"}</UiCopy></h2>
            <p className="mt-2 text-3xl font-semibold">₹{proPrice}<span className="ml-2 text-sm font-normal text-muted-foreground"><UiCopy>{"per month"}</UiCopy></span></p>
          </div>
          <ul className="flex-1 space-y-2 text-sm text-muted-foreground">
            <li><UiCopy>{"60 requests per minute"}</UiCopy></li>
            <li><UiCopy>{"Unlimited monthly requests"}</UiCopy></li>
            <li><UiCopy>{"Priority HLS on supported tracks"}</UiCopy></li>
            <li><UiCopy>{"Renew when your month ends"}</UiCopy></li>
          </ul>
          <Button asChild><Link to="/panel/billing"><UiCopy>{"Upgrade to Music Pro"}</UiCopy></Link></Button>
        </article>
      </div>
    </section>
  );
}
