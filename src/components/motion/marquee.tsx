import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Infinite horizontal loop (CSS transform only, paused on hover). The duplicate track is aria-hidden
 * and hidden entirely for reduced-motion users, who get a static row. Server-component safe.
 */
export function Marquee({ children, className, duration = 40, gapClassName = "gap-10 pr-10" }: { children: ReactNode; className?: string; duration?: number; gapClassName?: string }) {
  return (
    <div className={cn("marquee overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]", className)}>
      <div className="marquee-track flex w-max" style={{ "--marquee-duration": `${duration}s` } as React.CSSProperties}>
        <div className={cn("flex shrink-0 items-center", gapClassName)}>{children}</div>
        <div className={cn("marquee-dup flex shrink-0 items-center", gapClassName)} aria-hidden>{children}</div>
      </div>
    </div>
  );
}
