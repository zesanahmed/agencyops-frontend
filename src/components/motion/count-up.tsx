"use client";

import { useEffect, useRef } from "react";
import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { cn } from "@/lib/utils";
import { EASE } from "./tokens";

const defaultFormat = (n: number) => Math.round(n).toLocaleString("en-US");

/**
 * Shows the real number in the server HTML. If it is below the fold once the page is interactive, it counts up
 * from 0 when scrolled into view; numbers already on screen, or with reduced motion, are left as they are.
 * Pass a module-level `format` function (it is not re-read after mount).
 */
export function CountUp({ value, format = defaultFormat, duration = 1.2, className }: { value: number; format?: (n: number) => string; duration?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduce = useReducedMotion();
  const count = useMotionValue(value);
  const text = useTransform(count, (v) => format(v));
  const armed = useRef(false);

  useEffect(() => {
    const el = ref.current;
    armed.current = false;
    if (reduce || !el || el.getBoundingClientRect().top < window.innerHeight * 0.9) {
      count.set(value);
      return;
    }
    armed.current = true;
    count.set(0);
  }, [reduce, value, count]);

  useEffect(() => {
    if (!inView || !armed.current) return;
    armed.current = false;
    const controls = animate(count, value, { duration, ease: EASE });
    return () => controls.stop();
  }, [inView, value, duration, count]);

  return (
    <motion.span ref={ref} className={cn("tabular-nums lining-nums", className)}>
      {text}
    </motion.span>
  );
}
