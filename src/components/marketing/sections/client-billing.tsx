"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { ArrowRight, CircleCheck, CircleDashed, CircleDot, Clock, Lock, Receipt, ShieldCheck, UsersRound } from "lucide-react";
import { CountUp, Stagger, StaggerItem } from "@/components/motion";
import { Button } from "@/components/ui/button";
import { GlowBlob, GlowCard } from "../glow-card";
import { Ring } from "../mockups/charts";
import { Section, SectionHeader } from "../primitives";

const MILESTONES = [
  { name: "Discovery", state: "Done", icon: CircleCheck, tone: "text-success" },
  { name: "Design", state: "Done", icon: CircleCheck, tone: "text-success" },
  { name: "Build", state: "In progress", icon: CircleDot, tone: "text-sidebar-active-foreground" },
  { name: "Launch", state: "Upcoming", icon: CircleDashed, tone: "text-muted-foreground" },
];
const STAGES = ["Draft", "Open", "Paid"];

/** Portal and billing as one story: the client follows progress, pays by card, and the invoice turns Paid. */
export function ClientBilling() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-25% 0px" });
  const reduce = useReducedMotion();
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!inView || reduce) return;
    const t = setTimeout(() => setDone(true), 1600);
    return () => clearTimeout(t);
  }, [inView, reduce]);
  const paid = reduce || done;
  return (
    <Section id="client-portal" labelledBy="client-h" className="relative">
      <GlowBlob className="left-1/2 top-40 h-96 w-[48rem] -translate-x-1/2" />
      <SectionHeader center id="client-h" title="Clients see progress, not your internals." lead="Each client contact gets their own sign-in, separate from your team. They follow only the projects you grant them: progress, the tasks you choose to share, updates, messages, files, invoices. They are never added as internal members, and they never see your assignees, comments or internal discussion." />

      <div ref={ref} className="relative mt-14 grid items-stretch gap-5 lg:grid-cols-[1fr_auto_1fr]">
        <GlowCard featured className="reveal">
          <div className="relative rounded-2xl bg-aurora px-5 py-4"><p className="text-xs text-muted-foreground">Acme Corp · Client portal</p><p className="font-display text-2xl font-bold">Website Redesign</p></div>
          <div className="mt-5 flex items-center gap-6">
            <Ring value={72} animated><p className="text-2xl font-semibold"><CountUp value={72} />%</p></Ring>
            <Stagger className="flex-1 space-y-2.5">
              {MILESTONES.map((m) => <StaggerItem key={m.name}><div className="flex items-center gap-2.5 text-sm"><m.icon className={`size-4 ${m.tone}`} aria-hidden /><span className="font-medium">{m.name}</span><span className="ml-auto text-xs text-muted-foreground">{m.state}</span></div></StaggerItem>)}
            </Stagger>
          </div>
          <p className="mt-5 text-xs text-muted-foreground">Sample workspace · illustrative data</p>
        </GlowCard>

        <div aria-hidden className="flex items-center justify-center lg:flex-col">
          <span className="hidden h-full min-h-10 border-l border-dashed border-border-strong lg:block" />
          <span className="my-2 inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-muted-foreground"><ArrowRight className="size-3.5 rotate-90 lg:rotate-0" />pays by card</span>
          <span className="hidden h-full min-h-10 border-l border-dashed border-border-strong lg:block" />
        </div>

        <GlowCard className="reveal">
          <h3 className="font-display text-xl font-semibold">Invoices that get paid.</h3>
          <p className="mt-1.5 text-sm text-muted-foreground">Draft an invoice, send it, and the client pays by card through Stripe. An invoice shows as paid only when the payment provider confirms it.</p>
          <div className="mt-5 rounded-2xl border border-border bg-surface-muted p-4" aria-hidden>
            <div className="flex items-center justify-between"><span className="inline-flex items-center gap-2 text-sm"><Receipt className="size-4 text-muted-foreground" /><span className="font-mono text-xs font-semibold">INV-0042</span></span><span className="text-xs text-muted-foreground">Acme Corp</span></div>
            <div className="mt-3 flex items-center justify-between">
              <p className="text-2xl font-semibold tabular-nums">$4,800.00</p>
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={paid ? "paid" : "open"} initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.25 }} className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold ${paid ? "bg-success-soft text-success" : "bg-surface text-muted-foreground"}`}>
                  {paid ? <CircleCheck className="size-4" /> : <Clock className="size-4" />}{paid ? "Paid" : "Open"}
                </motion.span>
              </AnimatePresence>
            </div>
            <div className="mt-4 flex items-center gap-2">{STAGES.map((s, i) => <span key={s} className="flex flex-1 items-center gap-2 text-xs text-muted-foreground"><span className={`h-1.5 flex-1 rounded-full ${i < (paid ? 3 : 2) ? "bg-primary" : "bg-border-strong"}`} />{s}</span>)}</div>
            <p className={`mt-3 flex items-center gap-2 text-xs text-muted-foreground transition-opacity duration-500 ${paid ? "opacity-100" : "opacity-0"}`}><ShieldCheck className="size-4 text-success" />Confirmed by Stripe&apos;s signed notification</p>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">Payments in this deployment run in Stripe&apos;s test mode: no real money moves.</p>
        </GlowCard>
      </div>

      <div className="reveal mt-10 flex flex-col items-center gap-5">
        <div aria-hidden className="grid w-full max-w-xl grid-cols-[1fr_auto_1fr] items-center gap-3 text-xs">
          <div className="rounded-xl border border-border bg-surface p-3"><UsersRound className="mb-1 size-4 text-sidebar-active-foreground" /><p className="font-semibold">Your team</p><p className="text-muted-foreground">Owner, manager, team member</p></div>
          <div className="flex flex-col items-center gap-1 text-muted-foreground"><span className="h-5 border-l border-dashed border-border-strong" /><Lock className="size-4" /><span className="h-5 border-l border-dashed border-border-strong" /></div>
          <div className="rounded-xl border border-border bg-surface p-3"><UsersRound className="mb-1 size-4 text-muted-foreground" /><p className="font-semibold">Client portal</p><p className="text-muted-foreground">Separate sign-in, granted projects</p></div>
        </div>
        <Button asChild variant="secondary" className="h-11 rounded-full px-5"><Link href="/client/login">Open the client portal <ArrowRight /></Link></Button>
      </div>
    </Section>
  );
}
