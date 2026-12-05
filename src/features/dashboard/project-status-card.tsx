import { useId } from "react";
import { statusLabel } from "@/components/shared/status-badge";
import { cn } from "@/lib/utils";
import type { ProjectStatus } from "@/types/domain";
import { DashCard } from "./dash-card";
import type { statusBreakdown } from "./dashboard-metrics";

const STROKE: Record<ProjectStatus, string> = {
  ACTIVE: "stroke-status-active", COMPLETED: "stroke-status-completed", ON_HOLD: "stroke-status-on-hold", PLANNING: "", CANCELLED: "stroke-status-cancelled",
};
const DOT: Record<ProjectStatus, string> = {
  ACTIVE: "bg-status-active", COMPLETED: "bg-status-completed", ON_HOLD: "bg-status-on-hold", CANCELLED: "bg-status-cancelled",
  PLANNING: "border border-status-on-hold bg-[repeating-linear-gradient(45deg,var(--status-on-hold)_0_2px,var(--surface)_2px_4px)]",
};

const BAR: Record<ProjectStatus, string> = {
  ACTIVE: "bg-status-active", COMPLETED: "bg-status-completed", ON_HOLD: "bg-status-on-hold", CANCELLED: "bg-status-cancelled",
  PLANNING: "bg-[repeating-linear-gradient(45deg,var(--status-on-hold)_0_2px,var(--surface)_2px_4px)]",
};

/** Status donut: total in the middle, every status as a row with its share bar, count and percent. PLANNING is hatched, so color is never the only cue. */
export function ProjectStatusCard({ breakdown, truncatedNote }: { breakdown: ReturnType<typeof statusBreakdown>; truncatedNote?: string }) {
  const hatch = useId();
  const { total, items } = breakdown;
  const shown = items.filter((i) => i.count > 0);
  const segs = shown.map((i, k) => ({ ...i, len: (i.count / total) * 100, offset: shown.slice(0, k).reduce((a, x) => a + (x.count / total) * 100, 0) }));
  const summary = items.map((i) => `${statusLabel.project(i.status)} ${i.count}`).join(", ");
  return (
    <DashCard id="status-h" title="Project status" subtitle="All projects by stage">
      <div className="flex flex-col items-center gap-6 sm:flex-row sm:gap-10">
        <div role="img" aria-label={`${total} ${total === 1 ? "project" : "projects"}. ${summary}`} className="relative size-44 shrink-0">
          <svg viewBox="0 0 100 100" className="-rotate-90" aria-hidden>
            <defs>
              <pattern id={hatch} width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width="4" height="4" className="fill-surface" />
                <rect width="2" height="4" className="fill-status-on-hold" />
              </pattern>
            </defs>
            <g fill="none" strokeWidth="14">
              {segs.map((s) => {
                const dash = segs.length === 1 ? s.len : Math.max(s.len - 0.8, 0);
                return <circle key={s.status} cx="50" cy="50" r="40" pathLength={100} className={STROKE[s.status]} stroke={s.status === "PLANNING" ? `url(#${hatch})` : undefined} strokeDasharray={`${dash} ${100 - dash}`} strokeDashoffset={-s.offset} />;
              })}
            </g>
          </svg>
          <div className="absolute inset-0 grid place-items-center text-center" aria-hidden>
            <div><p className="font-display text-3xl font-semibold leading-none lining-nums">{total}</p><p className="mt-1 text-xs text-muted-foreground">{total === 1 ? "project" : "projects"}</p></div>
          </div>
        </div>
        <ul className="w-full min-w-0 flex-1 space-y-3 text-sm">
          {items.map((i) => (
            <li key={i.status} className="grid grid-cols-[minmax(0,6.5rem)_minmax(0,1fr)_2rem_3rem] items-center gap-3">
              <span className="flex min-w-0 items-center gap-2">
                <span className={cn("size-3 shrink-0 rounded-[4px]", DOT[i.status])} aria-hidden />
                <span className="truncate">{statusLabel.project(i.status)}</span>
              </span>
              <span className="h-2 overflow-hidden rounded-full bg-surface-muted" aria-hidden>
                <span className={cn("block h-full rounded-full", BAR[i.status])} style={{ width: `${i.pct}%` }} />
              </span>
              <span className="text-right font-semibold tabular-nums">{i.count}</span>
              <span className="text-right tabular-nums text-muted-foreground">{i.pct}%</span>
            </li>
          ))}
        </ul>
      </div>
      {truncatedNote ? <p className="mt-3 text-xs text-muted-foreground">{truncatedNote}</p> : null}
    </DashCard>
  );
}
