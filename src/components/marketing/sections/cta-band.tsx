import Link from "next/link";
import { Button } from "@/components/ui/button";

/** Final call to action on the same aurora gradient as the dashboard greeting banner. */
export function CtaBand() {
  return (
    <section aria-labelledby="cta-h" className="px-4 pb-24 pt-6 sm:px-6">
      <div className="reveal mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 rounded-3xl border border-border bg-aurora px-8 py-14 sm:px-14 md:flex-row md:items-center">
        <div className="space-y-2">
          <h2 id="cta-h" className="font-display text-[clamp(1.875rem,3.4vw,2.75rem)] font-semibold leading-[1.1] tracking-[-0.015em]">Set up in a few minutes.</h2>
          <p className="max-w-xl text-muted-foreground">Create an organization, invite your team by link, add your first project, then bring in your client.</p>
        </div>
        <div className="flex flex-wrap gap-3"><Button asChild size="lg" variant="secondary" className="h-12 rounded-full px-6"><Link href="/pricing">Pricing</Link></Button><Button asChild size="lg" className="h-12 rounded-full px-6"><Link href="/register">Get started</Link></Button></div>
      </div>
    </section>
  );
}
