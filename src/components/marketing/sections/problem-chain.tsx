import { LEVELS } from "../hierarchy";
import { Section, SectionHeader } from "../primitives";

/** Problem to structure: the five levels rise into place one after another as the section scrolls in (CSS only). */
export function ProblemChain() {
  return (
    <Section labelledBy="problem-h">
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <SectionHeader
          id="problem-h"
          eyebrow="The problem"
          title="Agency work gets lost between tools."
          lead="Status lives in one place, assignments in a chat thread, and decisions in someone's inbox. AgencyOps keeps the chain from organization to task in one structure, so the answer to “who is on this?” is always one click away."
        />
        <div className="relative pl-6">
          <span aria-hidden className="absolute bottom-8 left-[0.4rem] top-8 w-px bg-border-strong" />
          <ol aria-label="How AgencyOps is organized" className="rise relative space-y-3">
            {LEVELS.map((l, i) => (
              <li key={l.name} style={{ marginLeft: `${i * 0.75}rem` }} className="relative flex items-start gap-3 rounded-2xl border border-border bg-surface p-4 pl-5 shadow-(--shadow-card)">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary-soft text-sidebar-active-foreground ring-1 ring-primary/15"><l.icon className="size-4" aria-hidden /></span>
                <div><p className="font-semibold">{l.name}</p><p className="text-sm text-muted-foreground">{l.note}</p></div>
                <span aria-hidden className="absolute top-1/2 size-2.5 -translate-y-1/2 rounded-full border-2 border-background bg-primary" style={{ left: `-${1.41 + i * 0.75}rem` }} />
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Section>
  );
}
