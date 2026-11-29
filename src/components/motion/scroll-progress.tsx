"use client";

import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";

/** Thin reading-progress bar fixed to the top of the viewport (scaleX only). Hidden for reduced motion. */
export function ScrollProgress() {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 24, restDelta: 0.001 });
  if (reduce) return null;
  return <motion.div aria-hidden className="fixed inset-x-0 top-0 z-60 h-0.5 origin-left bg-primary" style={{ scaleX }} />;
}
