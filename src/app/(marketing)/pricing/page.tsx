import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EVERYTHING, FAQ, PLANS } from "@/lib/marketing-content";

export const metadata: Metadata = {
  title: "Pricing",
  description: "AgencyOps has a Free plan and a Pro plan. Owners upgrade from Settings; payments are handled by Stripe.",
  openGraph: { title: "AgencyOps pricing", description: "A Free plan to start and a Pro plan with unlimited members and projects." },
};

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
      <p className="font-mono text-xs uppercase tracking-widest text-primary">Pricing</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight">Start free. Upgrade when you outgrow it.</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted-foreground">Both plans include every feature. Pro removes the member and project limits.</p>

      <ul className="mt-6 grid gap-x-8 gap-y-2 sm:grid-cols-2" aria-label="Included in every plan">
        {EVERYTHING.map((i) => <li key={i} className="flex gap-2 text-sm"><Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />{i}</li>)}
      </ul>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {PLANS.map((p) => (
          <section key={p.id} aria-labelledby={`${p.id}-h`} className="flex flex-col rounded-lg border border-border-strong bg-surface p-6">
            <h2 id={`${p.id}-h`} className="text-lg font-semibold">{p.name}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{p.blurb}</p>
            <p className="mt-4 text-sm font-medium">{p.limit}</p>
            <Button asChild variant={p.variant} className="mt-6 w-full"><Link href={p.cta.href}>{p.cta.label}</Link></Button>
          </section>
        ))}
      </div>
      <p className="mt-4 text-xs text-muted-foreground">Prices are set in Stripe by whoever runs the deployment and are shown on Stripe&apos;s checkout page, not here.</p>

      <h2 className="mt-16 text-xl font-semibold tracking-tight">Questions</h2>
      <dl className="mt-6 space-y-6">{FAQ.map((f) => <div key={f.q}><dt className="font-medium">{f.q}</dt><dd className="mt-1 text-sm text-muted-foreground">{f.a}</dd></div>)}</dl>
    </div>
  );
}
