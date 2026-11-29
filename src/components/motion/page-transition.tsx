"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { DURATION, EASE } from "./tokens";

/**
 * Enter-only route transition (opacity + 8px rise). Intended for an App Router `template.tsx`,
 * which re-mounts on navigation; wired into the app shell in phase P2.
 */
export function PageTransition({ children, className }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: DURATION.base, ease: EASE }}>
      {children}
    </motion.div>
  );
}
