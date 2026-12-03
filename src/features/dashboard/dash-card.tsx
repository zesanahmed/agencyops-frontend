import { cn } from "@/lib/utils";

/** Neutral card used by every dashboard section: title, optional subtitle and a right-hand action. */
export function DashCard({ id, title, subtitle, action, className, children }: { id: string; title: string; subtitle?: string; action?: React.ReactNode; className?: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className={cn("rounded-xl border border-border bg-surface p-5 shadow-(--shadow-card)", className)}>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 id={id} className="font-sans text-base font-semibold">{title}</h2>
          {subtitle ? <p className="text-xs text-muted-foreground">{subtitle}</p> : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
