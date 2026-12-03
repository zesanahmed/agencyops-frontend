import { Badge, type BadgeTone } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

/** Neutral KPI card: label, display number (Playfair, lining figures) and one status chip. Color lives only in the chip. */
export function KpiCard({ label, value, chip, aside }: { label: string; value: React.ReactNode; chip: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-5 shadow-(--shadow-card)">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-muted-foreground">{label}</p>
        {aside}
      </div>
      <p className="mt-2 font-display text-4xl font-semibold leading-none lining-nums">{value}</p>
      <div className="mt-3">{chip}</div>
    </div>
  );
}

/** Pill with icon + text (never color alone). */
export function Chip({ tone = "neutral", icon: Icon, children, className }: { tone?: BadgeTone; icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>; children: React.ReactNode; className?: string }) {
  return <Badge tone={tone} className={cn("rounded-full px-2.5 py-1", className)}><Icon className="size-3" aria-hidden />{children}</Badge>;
}

const W = 96;
const H = 32;

/** Decorative trend line; the numbers live in the card text. */
export function Sparkline({ values, className }: { values: number[]; className?: string }) {
  const max = Math.max(...values, 1);
  const pts = values.map((v, i) => [(i / (values.length - 1)) * (W - 6) + 3, H - 4 - (v / max) * (H - 8)] as const);
  const last = pts[pts.length - 1];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} aria-hidden className={cn("text-primary", className)}>
      <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" pathLength={1} style={{ strokeDasharray: 1, animation: "draw-stroke 700ms var(--ease-brand) both" }} />
      <circle cx={last[0]} cy={last[1]} r="3" fill="currentColor" />
    </svg>
  );
}
