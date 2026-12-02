import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WordReveal } from "../primitives";
import { HeroMockup } from "./hero-mockup";

export function Hero() {
  return (
    <section aria-labelledby="hero-h" className="relative overflow-hidden pb-20 pt-10 sm:pt-14">
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[640px] w-[1200px] max-w-[170vw] -translate-x-1/2 bg-[radial-gradient(58%_55%_at_50%_0%,var(--aurora-from),color-mix(in_oklab,var(--aurora-to)_55%,transparent)_42%,transparent_72%)] opacity-90" />
      <div className="mx-auto max-w-6xl px-4 text-center sm:px-6">
        <h1 id="hero-h" className="mx-auto max-w-4xl font-display text-[clamp(2.5rem,4.9vw,4.25rem)] font-semibold leading-[1.06] tracking-[-0.02em]">
          <WordReveal text="Know what's moving, what's stuck, and" underline="who owns it." />
        </h1>
        <p className="mx-auto mt-6 max-w-2xl animate-hero-in text-lg text-muted-foreground [animation-delay:350ms] sm:text-xl">
          AgencyOps is where a small software agency runs its delivery: teams assigned to projects, projects broken into sprints, sprints into tasks — each with an owner, a priority and a conversation.
        </p>
        <div className="mt-8 flex animate-hero-in flex-wrap justify-center gap-3 [animation-delay:500ms]">
          <Button asChild size="lg" className="h-12 rounded-full px-6 text-base"><Link href="/register">Create your workspace <ArrowRight /></Link></Button>
          <Button asChild size="lg" variant="secondary" className="h-12 rounded-full px-6 text-base"><Link href="/login">Try the demo login</Link></Button>
        </div>
        <div className="animate-hero-in [animation-delay:650ms]"><HeroMockup /></div>
      </div>
    </section>
  );
}
