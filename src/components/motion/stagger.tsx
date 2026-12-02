import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Parent whose direct children reveal one after another as they scroll into view (CSS only, see `.reveal-stagger`). */
export function Stagger({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("reveal-stagger", className)}>{children}</div>;
}

/** Wrapper for one child of `Stagger`. */
export function StaggerItem({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={className}>{children}</div>;
}
