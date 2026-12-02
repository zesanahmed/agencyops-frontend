import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EVERYTHING, PLANS } from "@/lib/marketing-content";
import { GlowCard } from "../glow-card";
import { Section, SectionHeader } from "../primitives";

export function PricingTeaser() {
  return (
    <Section id="pricing" labelledBy="pricing-h">
      <SectionHeader id="pricing-h" center title="Start free. Upgrade when you outgrow it." lead="Both plans include every feature. Pro removes the member and project limits." />
      <ul aria-label="Included in every plan" className="reveal mx-auto mt-8 grid max-w-3xl gap-x-8 gap-y-2 sm:grid-cols-2">{EVERYTHING.map((i) => <li key={i} className="flex gap-2 text-sm"><Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />{i}</li>)}</ul>
      <div className="reveal-stagger mx-auto mt-10 grid max-w-3xl gap-5 md:grid-cols-2">
        {PLANS.map((p) => (
          <GlowCard key={p.id} featured={p.id === "pro"}>
            <h3 className="font-display text-xl font-semibold">{p.name}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{p.blurb}</p>
            <p className="mt-4 text-sm font-medium">{p.limit}</p>
            <Button asChild variant={p.variant} className="mt-6 h-11 w-full rounded-full"><Link href={p.cta.href}>{p.cta.label}</Link></Button>
          </GlowCard>
        ))}
      </div>
      <p className="reveal mt-6 text-center text-sm"><Link href="/pricing" className="inline-flex items-center gap-1 font-medium text-sidebar-active-foreground hover:underline">Compare plans and read the FAQ <ArrowRight className="size-4" aria-hidden /></Link></p>
    </Section>
  );
}
