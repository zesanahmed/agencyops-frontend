"use client";

import { useState } from "react";
import { ArrowUp, CircleDot, Flame } from "lucide-react";
import { cn } from "@/lib/utils";
import { Sparkline, StatusDonut, StatusLegend, WeekBars } from "../mockups/charts";
import { Board } from "./board";

const ROLES = [
  { id: "owner", label: "Owner", lead: "Runs the workspace: settings, the plan and members." },
  { id: "manager", label: "Manager", lead: "Runs delivery: teams, projects, clients and invoices." },
  { id: "member", label: "Team member", lead: "Gets the work done: tasks, comments, their projects." },
] as const;

const Row = ({ children }: { children: React.ReactNode }) => <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-surface px-3 py-2 text-xs">{children}</div>;

function OwnerMock() {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2">
        {[["Members", "8"], ["Plan", "Pro"], ["Paid this month", "$18,400"]].map(([k, v]) => <div key={k} className="rounded-lg border border-border bg-surface p-3"><p className="text-[11px] text-muted-foreground">{k}</p><p className="mt-1 font-display text-xl font-bold lining-nums">{v}</p></div>)}
      </div>
      <div className="rounded-lg border border-border bg-surface p-3"><p className="mb-2 text-xs font-semibold">Payments this quarter</p><Sparkline className="h-14 w-full" /></div>
      <Row><span>Plan &amp; billing</span><span className="font-semibold text-sidebar-active-foreground">Owner only</span></Row>
    </div>
  );
}
function ManagerMock() {
  return (
    <div className="space-y-2">
      {[["Website Redesign", "Active", 78], ["Mobile App MVP", "Planning", 12], ["Brand Refresh", "On hold", 40]].map(([n, st, pr]) => (
        <div key={n} className="rounded-lg border border-border bg-surface p-3 text-xs">
          <div className="flex items-center justify-between"><span className="font-semibold">{n}</span><span className="inline-flex items-center gap-1 rounded-full bg-surface-muted px-2 py-0.5 font-semibold text-muted-foreground"><CircleDot className="size-3" />{st}</span></div>
          <div className="mt-2 h-1.5 rounded-full bg-border-strong"><div className="h-full rounded-full bg-primary" style={{ width: `${pr}%` }} /></div>
        </div>
      ))}
      <Row><span>Invite teammates</span><span className="font-semibold text-sidebar-active-foreground">Manager</span></Row>
    </div>
  );
}
function MemberMock() {
  return (
    <div className="space-y-3">
      <div className="rounded-xl bg-aurora px-4 py-3"><p className="font-display text-lg font-bold">Good morning, Maya</p><p className="text-xs">2 tasks are due soon.</p></div>
      {[["Fix invoice PDF layout", "High", Flame, "bg-warning-soft text-warning"], ["Review homepage v2", "Medium", ArrowUp, "bg-surface-muted text-muted-foreground"]].map(([t, p, I, c]) => {
        const Icon = I as typeof Flame;
        return <Row key={t as string}><span className="font-medium">{t as string}</span><span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold ${c as string}`}><Icon className="size-3" />{p as string}</span></Row>;
      })}
    </div>
  );
}
const MOCK = { owner: OwnerMock, manager: ManagerMock, member: MemberMock };

export function DeliverVisual({ active }: { active: boolean }) {
  return <Board running={active} />;
}

export function RolesVisual() {
  const [role, setRole] = useState<(typeof ROLES)[number]["id"]>("owner");
  return (
    <div>
      <div role="group" aria-label="Role" className="inline-flex rounded-full border border-border bg-surface-muted p-0.5">
        {ROLES.map((r) => (
          <button key={r.id} type="button" aria-pressed={role === r.id} onClick={() => setRole(r.id)} className={cn("min-h-9 rounded-full px-3.5 text-xs font-semibold transition-colors", role === r.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}>{r.label}</button>
        ))}
      </div>
      {/* All three panels share one grid cell, so the area is as tall as the tallest and never jumps when the role changes. */}
      <div className="grid">
        {ROLES.map((r) => {
          const Mock = MOCK[r.id];
          const on = role === r.id;
          return (
            <div key={r.id} aria-hidden={!on} inert={!on} className={cn("col-start-1 row-start-1 transition-opacity duration-250", on ? "opacity-100" : "invisible opacity-0")}>
              <p className="mt-3 text-sm text-muted-foreground">{r.lead}</p>
              <div className="mt-4"><Mock /></div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function TrackVisual() {
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      <div className="min-w-0 rounded-2xl border border-border bg-surface-muted p-4">
        <p className="mb-3 text-xs font-semibold">Project status</p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3"><StatusDonut idPrefix="tour" size={104} /><StatusLegend className="min-w-[9.5rem] flex-1 text-xs" /></div>
      </div>
      <div className="min-w-0 rounded-2xl border border-border bg-surface-muted p-4"><p className="mb-3 text-xs font-semibold">Weekly activity</p><WeekBars height={118} /></div>
      <div className="rounded-2xl border border-border bg-surface-muted p-4 md:col-span-2">
        <div className="flex items-end justify-between gap-4"><div><p className="text-xs font-semibold">Paid this month</p><p className="mt-1 text-2xl font-semibold tabular-nums">$18,400</p><p className="text-xs text-muted-foreground">$2,150 outstanding</p></div><Sparkline className="h-14 w-48" /></div>
      </div>
    </div>
  );
}
