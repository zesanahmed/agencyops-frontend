"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion, useInView, useReducedMotion } from "motion/react";
import { ArrowDown, ArrowUp, Flame, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

export type Card = { id: string; title: string; prio: "Urgent" | "High" | "Medium" | "Low"; who: string; col: number };
const COLS = ["To do", "In progress", "In review", "Done"];
const PRIO = {
  Urgent: { icon: Flame, cls: "bg-danger-soft text-danger" },
  High: { icon: ArrowUp, cls: "bg-warning-soft text-warning" },
  Medium: { icon: Minus, cls: "bg-surface-muted text-muted-foreground" },
  Low: { icon: ArrowDown, cls: "bg-surface-muted text-muted-foreground" },
};
const POOL: Omit<Card, "id" | "col">[] = [
  { title: "Add client invite flow", prio: "High", who: "MA" }, { title: "QA mobile checkout", prio: "Medium", who: "RK" }, { title: "Write sprint goal", prio: "Low", who: "AL" },
  { title: "Fix invoice PDF layout", prio: "Urgent", who: "MA" }, { title: "Update onboarding copy", prio: "Low", who: "SN" }, { title: "Review homepage v2", prio: "High", who: "RK" },
];
export const START: Card[] = [
  { id: "c0", title: "Design review", prio: "High", who: "AL", col: 0 }, { id: "c1", title: "Set up CI checks", prio: "Medium", who: "RK", col: 0 },
  { id: "c2", title: "Landing page QA", prio: "High", who: "MA", col: 1 }, { id: "c3", title: "Stripe test payments", prio: "Urgent", who: "SN", col: 2 }, { id: "c4", title: "Seed demo data", prio: "Low", who: "AL", col: 3 },
];

/** A column holds at most this many cards, so the board can keep one fixed height. */
export const COLUMN_CAPACITY = 3;

export function step(cards: Card[], tick: number): Card[] {
  const c = [2, 1, 0][tick % 3];
  const moving = cards.find((x) => x.col === c);
  const blocked = cards.filter((x) => x.col === c + 1).length >= COLUMN_CAPACITY;
  let next = moving && !blocked ? cards.map((k) => (k.id === moving.id ? { ...k, col: c + 1 } : k)) : cards;
  const done = next.filter((k) => k.col === 3);
  if (done.length > 2) next = next.filter((k) => k.id !== done[0].id);
  if (next.filter((k) => k.col === 0).length < 2) { const p = POOL[tick % POOL.length]; next = [...next, { ...p, id: `n${tick}`, col: 0 }]; }
  return next;
}

/** A kanban board that moves its own cards while `running` and on screen (layout animation = transforms only). */
export function Board({ running = true }: { running?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-15% 0px" });
  const reduce = useReducedMotion();
  const group = useId();
  const [cards, setCards] = useState<Card[]>(START);
  const tick = useRef(0);
  useEffect(() => {
    if (reduce || !inView || !running) return;
    const t = setInterval(() => { const n = tick.current++; setCards((cs) => step(cs, n)); }, 2200);
    return () => clearInterval(t);
  }, [inView, reduce, running]);
  return (
    <div ref={ref}>
      <LayoutGroup id={group}>
        <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4 [&>*]:min-w-0">
          {COLS.map((name, ci) => (
            <div key={name} className="h-81 rounded-2xl border border-border bg-surface-muted p-2">
              <p className="mb-2.5 flex items-center justify-between px-1 text-xs font-semibold">{name}<span className="rounded-full bg-surface px-2 text-[11px] text-muted-foreground tabular-nums">{cards.filter((c) => c.col === ci).length}</span></p>
              <div className="space-y-2">
                <AnimatePresence initial={false}>
                  {cards.filter((c) => c.col === ci).map((c) => {
                    const P = PRIO[c.prio];
                    return (
                      <motion.div key={c.id} layout layoutId={c.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }} className="flex h-22 flex-col justify-between rounded-xl border border-border bg-surface p-2 text-xs shadow-(--shadow-card)">
                        <p className="line-clamp-2 font-medium leading-4">{c.title}</p>
                        <div className="flex items-center justify-between gap-1">
                          <span className={cn("inline-flex min-w-0 items-center gap-1 rounded-full px-1.5 py-0.5 text-[11px] font-semibold", P.cls)}><P.icon className="size-3" />{c.prio}</span>
                          <span className="grid size-5 shrink-0 place-items-center rounded-full border border-border bg-background text-[9px] font-bold">{c.who}</span>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            </div>
          ))}
        </div>
      </LayoutGroup>
    </div>
  );
}
