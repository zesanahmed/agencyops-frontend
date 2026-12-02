import { Building2, CalendarRange, CreditCard, ListChecks } from "lucide-react";
import { Stagger, StaggerItem } from "@/components/motion";
import { STEPS } from "@/lib/marketing-content";
import { GlowCard } from "../glow-card";
import { Section, SectionHeader } from "../primitives";

const ICONS = [Building2, CalendarRange, ListChecks, CreditCard];
const CHIPS = [["Owner", "Manager", "Team member"], ["Project", "Sprint 4", "Goal set"], ["High", "@Maya", "2 of 5"], ["Invoice", "Open", "Paid"]];

/** Four steps in a row; a line fills behind the numbers as the section scrolls in (CSS scaleX, no JS). */
export function HowItWorks() {
  return (
    <Section id="how" labelledBy="how-h">
      <SectionHeader center id="how-h" title="From a new workspace to paid invoices in four steps." />
      <div className="relative mt-14">
        <span aria-hidden className="absolute left-[12.5%] right-[12.5%] top-[1.35rem] hidden h-0.5 rounded-full bg-border-strong lg:block" />
        <span aria-hidden className="grow-x absolute left-[12.5%] right-[12.5%] top-[1.35rem] hidden h-0.5 rounded-full bg-primary lg:block" />
        <Stagger className="relative grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => {
            const Icon = ICONS[i];
            return (
              <StaggerItem key={s.n} className="flex flex-col items-center text-center">
                <span className="grid size-11 place-items-center rounded-full border-2 border-primary bg-background font-mono text-sm font-semibold text-sidebar-active-foreground">{s.n}</span>
                <GlowCard className="mt-6 w-full flex-1" featured={i === 3}>
                  <span className="mx-auto grid size-11 place-items-center rounded-xl bg-primary-soft text-sidebar-active-foreground ring-1 ring-primary/20"><Icon className="size-5" aria-hidden /></span>
                  <h3 className="mt-4 font-display text-lg font-semibold">{s.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{s.body}</p>
                  <ul aria-hidden className="mt-4 flex flex-wrap justify-center gap-1.5">{CHIPS[i].map((c) => <li key={c} className="rounded-full border border-border bg-surface-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">{c}</li>)}</ul>
                </GlowCard>
              </StaggerItem>
            );
          })}
        </Stagger>
      </div>
    </Section>
  );
}
