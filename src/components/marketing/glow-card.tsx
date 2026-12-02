import type { ReactNode } from "react";
import { SpotlightCard } from "@/components/motion";
import { cn } from "@/lib/utils";

/**
 * Feature card with a gradient hairline border and a soft pointer glow. `featured` strengthens the border.
 * (Landing only: app screens keep gradients to the greeting banner.)
 */
export function GlowCard({ children, className, featured }: { children: ReactNode; className?: string; featured?: boolean }) {
  return (
    <div className={cn("rounded-2xl bg-linear-to-br p-px transition-colors", featured ? "from-primary/70 via-primary/25 to-border" : "from-primary/30 via-border to-border hover:from-primary/60", className)}>
      <SpotlightCard className="h-full rounded-[calc(1rem-1px)] border-0 p-6">{children}</SpotlightCard>
    </div>
  );
}

/** Soft aurora glow placed behind a showcase visual. Decorative. */
export function GlowBlob({ className }: { className?: string }) {
  // A radial gradient fades out by itself: no CSS blur filter, which is costly to paint on low-end phones.
  return <div aria-hidden className={cn("pointer-events-none absolute -z-10 animate-drift bg-[radial-gradient(closest-side,var(--aurora-from),color-mix(in_oklab,var(--aurora-to)_50%,transparent)_55%,transparent)] opacity-70 dark:opacity-50", className)} />;
}
