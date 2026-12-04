import { cn } from "@/lib/utils";

/** Labelled completion ring. The number is Geist + tabular figures (Playfair has none) and is always shown as text. */
export function ProgressRing({ percent, label, caption, size = 128, className }: { percent: number; label: string; caption?: string; size?: number; className?: string }) {
  const v = Math.min(100, Math.max(0, Math.round(percent)));
  const offset = 1 - v / 100;
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={v} className={cn("relative shrink-0", className)} style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="-rotate-90" aria-hidden>
        <circle cx="50" cy="50" r="42" fill="none" strokeWidth="10" className="stroke-border" />
        {v > 0 ? (
          <circle cx="50" cy="50" r="42" fill="none" strokeWidth="10" strokeLinecap="round" pathLength={1} className="stroke-primary"
            style={{ strokeDasharray: 1, strokeDashoffset: offset, ["--dash-to" as string]: offset, animation: "draw-stroke 700ms var(--ease-brand) both" }} />
        ) : null}
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center" aria-hidden>
        <div>
          <p className="text-2xl font-semibold leading-none tabular-nums">{v}%</p>
          {caption ? <p className="mt-1 text-xs text-muted-foreground">{caption}</p> : null}
        </div>
      </div>
    </div>
  );
}
