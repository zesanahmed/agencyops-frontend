import { cn } from "@/lib/utils";
import { DashCard } from "./dash-card";
import type { WeeklyActivity } from "./dashboard-metrics";

/**
 * Bars with a value label on every bar and gridlines at 0 / half / top. Inactive bars use --chart-bar; the busiest day is primary
 * and bold in the axis. Only transform animates (bars grow from the baseline).
 */
export function WeeklyActivityCard({ week }: { week: WeeklyActivity }) {
  const { days, axisMax, busiest, total, partial } = week;
  const ticks = [axisMax, axisMax / 2, 0];
  const label = days.map((d) => `${d.label} ${d.count}`).join(", ");
  return (
    <DashCard id="weekly-h" title="Weekly activity" subtitle="Events logged this week, Mon to Sun"
      action={total > 0 && days[busiest] ? <p className="shrink-0 text-right text-xs text-muted-foreground"><span className="font-semibold tabular-nums text-foreground">{total}</span> {total === 1 ? "event" : "events"} · busiest {days[busiest].label}</p> : undefined}>
      {total === 0 ? (
        <p className="py-16 text-center text-sm text-muted-foreground">No activity logged yet this week.</p>
      ) : (
        <div role="img" aria-label={`Events per day this week. ${label}`} className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-2 pt-5">
          <div className="relative h-52 text-right text-xs tabular-nums text-muted-foreground" aria-hidden>
            {ticks.map((t) => <span key={t} className="absolute right-0 -translate-y-1/2" style={{ top: `${100 - (t / axisMax) * 100}%` }}>{t}</span>)}
          </div>
          <div className="relative h-52" aria-hidden>
            {ticks.map((t) => <div key={t} className="absolute inset-x-0 border-t border-border" style={{ top: `${100 - (t / axisMax) * 100}%` }} />)}
            <div className="absolute inset-0 flex justify-between gap-2 px-1">
              {days.map((d, i) => {
                const pct = (d.count / axisMax) * 100;
                return (
                  <div key={d.label} className="relative h-full min-w-0 flex-1">
                    <div
                      className={cn("absolute inset-x-0 bottom-0 mx-auto w-full max-w-14 origin-bottom rounded-t-md", i === busiest ? "bg-primary" : "bg-chart-bar")}
                      style={{ height: `${pct}%`, minHeight: d.count ? 4 : 0, animation: "grow-y 500ms var(--ease-brand) both", animationDelay: `${i * 60}ms` }}
                    />
                    <span className={cn("absolute inset-x-0 text-center text-xs font-semibold tabular-nums", i === busiest && "text-primary")} style={{ bottom: `calc(${pct}% + ${d.count ? 4 : 2}px)` }}>{d.count}</span>
                  </div>
                );
              })}
            </div>
          </div>
          <div />
          <div className="mt-2 flex justify-between gap-2 px-1 text-xs text-muted-foreground" aria-hidden>
            {days.map((d, i) => <span key={d.label} className={cn("min-w-0 flex-1 text-center", i === busiest && "font-bold text-foreground")}>{d.label}</span>)}
          </div>
        </div>
      )}
      {partial ? <p className="mt-3 text-xs text-muted-foreground">Based on the latest events only; busy weeks may be undercounted.</p> : null}
    </DashCard>
  );
}
