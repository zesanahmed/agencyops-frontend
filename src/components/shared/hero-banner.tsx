import { cn } from "@/lib/utils";

export const BANNER_LINK = "underline decoration-primary decoration-2 underline-offset-4 hover:decoration-foreground";

/**
 * The one gradient surface at the top of a role dashboard (Plan rule 11). Text stays on `foreground`.
 * `soft` is the calmer variant for the client portal: the same aurora at lower strength plus a hairline border.
 */
export function HeroBanner({ title, children, action, soft = false, className }: { title: string; children?: React.ReactNode; action?: React.ReactNode; soft?: boolean; className?: string }) {
  return (
    <div className={cn("flex items-center justify-between gap-3 rounded-xl px-4 py-3 text-foreground sm:px-5 sm:py-3.5 lg:py-4", soft ? "border border-border bg-linear-to-r from-aurora-from/60 to-aurora-to/60" : "bg-linear-to-r from-aurora-from to-aurora-to", className)}>
      <div className="min-w-0 flex-1">
        <h1 className="text-title text-lg! leading-tight font-semibold tracking-tight sm:text-xl! lg:text-2xl!" suppressHydrationWarning>{title}</h1>
        <div className="mt-0.5 min-h-5 text-[13px] leading-5 sm:text-sm">{children}</div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
