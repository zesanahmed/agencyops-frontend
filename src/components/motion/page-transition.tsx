import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Enter-only route transition (opacity + 8px rise), CSS only. Intended for an App Router `template.tsx`,
 * which re-mounts on navigation; wired into the app shell in phase P2.
 */
export function PageTransition({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("animate-page-in", className)}>{children}</div>;
}
