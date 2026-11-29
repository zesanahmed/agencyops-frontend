"use client";

import { useEffect, useRef } from "react";
import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { cn } from "@/lib/utils";
import { EASE } from "./tokens";

const defaultFormat = (n: number) => Math.round(n).toLocaleString("en-US");

/** Counts from 0 to `value` once when scrolled into view. Reduced-motion users get the final number at once. Pass a module-level `format` function (it is not re-read after mount). */
export function CountUp({ value, format = defaultFormat, duration = 1.2, className }: { value: number; format?: (n: number) => string; duration?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduce = useReducedMotion();
  const count = useMotionValue(0);
  const text = useTransform(count, (v) => format(v));

  useEffect(() => {
    if (reduce) {
      count.set(value);
      return;
    }
    if (!inView) return;
    const controls = animate(count, value, { duration, ease: EASE });
    return () => controls.stop();
  }, [inView, reduce, value, duration, count]);

  return (
    <motion.span ref={ref} className={cn("tabular-nums lining-nums", className)}>
      {text}
    </motion.span>
  );
}
