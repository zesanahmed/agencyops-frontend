import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

/** Project statuses and their fills. COMPLETED is ink, PLANNING is hatched (never color alone). */
export const STATUS_DATA = [
  { key: "active", label: "Active", value: 5, cls: "stroke-status-active", dot: "bg-status-active" },
  { key: "completed", label: "Completed", value: 3, cls: "stroke-status-completed", dot: "bg-status-completed" },
  { key: "on-hold", label: "On hold", value: 2, cls: "stroke-status-on-hold", dot: "bg-status-on-hold" },
  { key: "planning", label: "Planning", value: 1, cls: "", dot: "bg-[repeating-linear-gradient(45deg,var(--status-on-hold)_0_2px,var(--surface)_2px_4px)] border border-status-on-hold" },
  { key: "cancelled", label: "Cancelled", value: 1, cls: "stroke-status-cancelled", dot: "bg-status-cancelled" },
];

export const WEEK = [
  { day: "Mon", v: 14 }, { day: "Tue", v: 11 }, { day: "Wed", v: 22 }, { day: "Thu", v: 31 }, { day: "Fri", v: 18 }, { day: "Sat", v: 9 }, { day: "Sun", v: 6 },
];

/** Ring donut with the total in the middle. */
export function StatusDonut({ idPrefix, size = 120, className }: { idPrefix: string; size?: number; className?: string }) {
  const total = STATUS_DATA.reduce((a, d) => a + d.value, 0);
  const offsets = STATUS_DATA.map((_, i) => STATUS_DATA.slice(0, i).reduce((a, d) => a + (d.value / total) * 100, 0));
  const hatch = `${idPrefix}-hatch`;
  return (
    <div className={cn("relative shrink-0", className)} style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" width={size} height={size} className="-rotate-90">
        <defs>
          <pattern id={hatch} width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="4" height="4" className="fill-surface" />
            <rect width="2" height="4" className="fill-status-on-hold" />
          </pattern>
        </defs>
        <g fill="none" strokeWidth="14">
          {STATUS_DATA.map((d, i) => {
            const len = (d.value / total) * 100;
            return (
              <circle key={d.key} cx="50" cy="50" r="40" pathLength="100" className={d.cls} stroke={d.key === "planning" ? `url(#${hatch})` : undefined} strokeDasharray={`${Math.max(len - 0.8, 0)} ${100 - Math.max(len - 0.8, 0)}`} strokeDashoffset={-offsets[i]} />
            );
          })}
        </g>
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div><p className="font-display text-2xl font-bold leading-none lining-nums">{total}</p><p className="text-[11px] text-muted-foreground">projects</p></div>
      </div>
    </div>
  );
}

export function StatusLegend({ className }: { className?: string }) {
  const total = STATUS_DATA.reduce((a, d) => a + d.value, 0);
  return (
    <ul className={cn("space-y-1.5 text-sm", className)}>
      {STATUS_DATA.map((d) => (
        <li key={d.key} className="grid grid-cols-[14px_minmax(0,1fr)_auto_2.5rem] items-center gap-2">
          <span className={cn("size-3 rounded-[4px]", d.dot)} aria-hidden />
          <span className="truncate">{d.label}</span>
          <span className="font-semibold tabular-nums">{d.value}</span>
          <span className="text-right text-muted-foreground tabular-nums">{Math.round((d.value / total) * 100)}%</span>
        </li>
      ))}
    </ul>
  );
}

/** Bars with value labels and gridlines; the busiest day is highlighted. `animated` grows the bars as they scroll in (CSS). */
export function WeekBars({ height = 150, animated = false }: { height?: number; animated?: boolean }) {
  const max = 32;
  const peak = Math.max(...WEEK.map((w) => w.v));
  return (
    <div>
      <div className="relative ml-7" style={{ height }}>
        {[0, 15, 30].map((g) => (
          <div key={g} className="absolute inset-x-0 border-t border-border" style={{ bottom: `${(g / max) * 100}%` }}>
            <span className="absolute -left-7 -top-2 text-[11px] text-muted-foreground tabular-nums">{g}</span>
          </div>
        ))}
        <div className="absolute inset-0 flex items-end gap-2.5">
          {WEEK.map((w, i) => (
            <div key={w.day} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
              <span className={cn("text-[11px] tabular-nums", w.v === peak ? "font-bold" : "font-medium")}>{w.v}</span>
              <div className={cn("w-full rounded-t-md", animated && "grow-y", w.v === peak ? "bg-primary" : "bg-chart-bar")} style={{ height: `${(w.v / max) * 100 * 0.86}%`, "--i": i } as CSSProperties} />
            </div>
          ))}
        </div>
      </div>
      <div className="ml-7 mt-2 flex gap-2.5 text-[11px] text-muted-foreground">
        {WEEK.map((w) => <span key={w.day} className={cn("flex-1 text-center", w.v === peak && "font-bold text-foreground")}>{w.day}</span>)}
      </div>
    </div>
  );
}

export function Sparkline({ className, animated = false }: { className?: string; animated?: boolean }) {
  return (
    <svg viewBox="0 0 96 28" className={cn("h-7 w-24", className)} aria-hidden>
      <polyline points="0,22 16,16 32,19 48,10 64,13 80,5 94,6" fill="none" className={cn("stroke-primary", animated && "draw-view")} pathLength={animated ? 1 : undefined} strokeDasharray={animated ? 1 : undefined} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Progress ring (SVG stroke). `value` is 0-100; `animated` draws the arc as it scrolls in (CSS). */
export function Ring({ value, size = 132, animated = false, children }: { value: number; size?: number; animated?: boolean; children?: React.ReactNode }) {
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx="50" cy="50" r="42" fill="none" strokeWidth="9" className="stroke-surface-muted" />
        <circle cx="50" cy="50" r="42" fill="none" strokeWidth="9" strokeLinecap="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - value / 100} className={cn("stroke-primary", animated && "draw-view")} style={{ "--dash-to": 1 - value / 100 } as CSSProperties} />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
    </div>
  );
}
