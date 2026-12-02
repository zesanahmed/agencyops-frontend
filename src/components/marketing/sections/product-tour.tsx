"use client";

import { useState } from "react";
import { Activity, ChevronLeft, ChevronRight, ListChecks, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { GlowBlob } from "../glow-card";
import { DeliverVisual, RolesVisual, TrackVisual } from "./tour-visuals";

const SLIDES = [
  { id: "deliver", icon: ListChecks, title: "Deliver", heading: "Move work forward, and everyone sees it.", body: "Tasks carry a priority and an owner. Update a status and the board, the activity feed and the people watching all stay in step." },
  { id: "roles", icon: ShieldCheck, title: "Roles", heading: "Everyone sees what their role needs.", body: "The same workspace looks different to an owner, a manager and a team member, and the server enforces it, not just the screen." },
  { id: "track", icon: Activity, title: "Track", heading: "See where every project stands.", body: "Status, weekly activity and payments in charts you can read in a second: values on every bar, a label on every slice." },
] as const;

function Visual({ id, active }: { id: (typeof SLIDES)[number]["id"]; active: boolean }) {
  if (id === "deliver") return <DeliverVisual active={active} />;
  if (id === "roles") return <RolesVisual />;
  return <TrackVisual />;
}

/** Carousel on a dark stage: the centre card is live, its neighbours hint at what is next. */
export function ProductTour() {
  const [i, setI] = useState(0);
  const n = SLIDES.length;
  const go = (d: number) => setI((x) => (x + d + n) % n);
  const slots = [(i - 1 + n) % n, i, (i + 1) % n];
  return (
    <section id="tour" aria-labelledby="tour-h" className="scroll-mt-24 border-t border-border px-3 py-14 sm:px-6 sm:py-20">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-band px-4 py-14 text-band-foreground sm:px-10">
        <GlowBlob className="-top-32 left-1/2 h-96 w-[44rem] -translate-x-1/2 opacity-40 dark:opacity-30" />
        <div className="reveal mx-auto max-w-2xl text-center">
          <h2 id="tour-h" className="font-display text-[clamp(1.875rem,3.4vw,2.75rem)] font-semibold leading-[1.1] tracking-[-0.015em]">See it work, one view at a time.</h2>
          <p className="mt-4 text-lg text-band-muted">A task board that moves, role views that differ, and progress you can read in a second.</p>
        </div>
        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="Product tour"
          onKeyDown={(e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }}
          className="reveal relative mt-12"
        >
          <div className="grid grid-cols-1 items-center gap-5 lg:grid-cols-[minmax(0,0.55fr)_minmax(0,1.7fr)_minmax(0,0.55fr)]">
            {slots.map((idx, pos) => {
              const s = SLIDES[idx];
              if (pos !== 1) {
                // Preview card: the visual may contain buttons, so the click target is a separate overlay button (no nested buttons).
                return (
                  <div key={pos} aria-hidden inert className="relative hidden h-[26rem] overflow-hidden rounded-3xl border border-border bg-surface p-5 text-foreground opacity-75 transition-opacity hover:opacity-90 lg:block">
                    <p className="flex items-center gap-2 font-semibold"><s.icon className="size-4 text-sidebar-active-foreground" />{s.title}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{s.heading}</p>
                    <div className={cn("mt-4 h-72 overflow-hidden mask-[linear-gradient(to_bottom,black_55%,transparent)]", pos === 0 ? "flex justify-end" : "")}><div className="w-[34rem] shrink-0"><Visual id={s.id} active={false} /></div></div>
                  </div>
                );
              }
              // The three live slides share one grid cell: the cell is as tall as the tallest, so switching slides never moves the page.
              return (
                <div key={pos} className="grid min-w-0 grid-cols-1">
                  {SLIDES.map((sl, k) => {
                    const on = k === i;
                    return (
                      <div key={sl.id} role="group" aria-roledescription="slide" aria-label={`${k + 1} of ${n}: ${sl.title}`} aria-hidden={!on} inert={!on} className={cn("col-start-1 row-start-1 rounded-3xl border border-primary/40 bg-surface p-5 text-foreground shadow-[0_0_90px_-24px_var(--primary)] transition-opacity duration-250 sm:p-7", on ? "opacity-100" : "invisible opacity-0")}>
                        <p className="flex items-center gap-2 text-sm font-semibold text-sidebar-active-foreground"><sl.icon className="size-4" aria-hidden />{sl.title}</p>
                        <h3 className="mt-2 font-display text-2xl font-semibold">{sl.heading}</h3>
                        <p className="mt-2 max-w-xl text-sm text-muted-foreground">{sl.body}</p>
                        <div className="mt-6"><Visual id={sl.id} active={on} /></div>
                        <p className="mt-4 text-xs text-muted-foreground">Sample workspace · illustrative data</p>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
          <div className="mt-8 flex items-center justify-center gap-3">
            <button type="button" aria-label="Previous slide" onClick={() => go(-1)} className="grid size-11 place-items-center rounded-full border border-border bg-surface text-foreground transition-colors hover:bg-surface-muted"><ChevronLeft className="size-5" /></button>
            <div className="flex gap-1.5" role="group" aria-label="Choose a view">
              {SLIDES.map((s, k) => (
                <button key={s.id} type="button" aria-label={`Show ${s.title}`} aria-current={k === i} onClick={() => setI(k)} className={cn("min-h-11 rounded-full px-4 text-sm font-medium transition-colors", k === i ? "bg-primary text-primary-foreground" : "text-band-muted hover:text-band-foreground")}>{s.title}</button>
              ))}
            </div>
            <button type="button" aria-label="Next slide" onClick={() => go(1)} className="grid size-11 place-items-center rounded-full border border-border bg-surface text-foreground transition-colors hover:bg-surface-muted"><ChevronRight className="size-5" /></button>
          </div>
        </div>
      </div>
    </section>
  );
}
