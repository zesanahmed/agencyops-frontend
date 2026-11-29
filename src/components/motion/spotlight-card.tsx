"use client";

import { useRef } from "react";
import { cn } from "@/lib/utils";

/** Card with a soft glow that follows the pointer. Position is written to CSS vars (no React re-render). */
export function SpotlightCard({ className, children, onPointerMove, ...props }: React.ComponentProps<"div">) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={ref}
      className={cn("spotlight relative overflow-hidden rounded-xl border border-border bg-surface", className)}
      onPointerMove={(e) => {
        const el = ref.current;
        if (el) {
          const rect = el.getBoundingClientRect();
          el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
          el.style.setProperty("--my", `${e.clientY - rect.top}px`);
        }
        onPointerMove?.(e);
      }}
      {...props}
    >
      <div aria-hidden className="spotlight-glow pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-250" />
      <div className="relative">{children}</div>
    </div>
  );
}
