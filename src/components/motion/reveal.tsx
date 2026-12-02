import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Fades/slides content in as it scrolls into view. Pure CSS (see `.reveal` in globals.css): works in Server
 * Components, is fully visible without JavaScript or with reduced motion, and never hides anything in the HTML.
 */
export function Reveal({ children, className, y }: { children: ReactNode; className?: string; y?: number }) {
  return (
    <div className={cn("reveal", className)} style={y === undefined ? undefined : ({ "--reveal-y": `${y}px` } as CSSProperties)}>
      {children}
    </div>
  );
}
