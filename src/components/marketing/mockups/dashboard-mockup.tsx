import { Activity, ArrowUpRight, Bell, Briefcase, ChevronsUpDown, FolderKanban, LayoutDashboard, ListChecks, Plus, Receipt, Search, UsersRound } from "lucide-react";
import { cn } from "@/lib/utils";
import { Sparkline, StatusDonut, StatusLegend, WeekBars } from "./charts";

const NAV = [
  { icon: LayoutDashboard, label: "Overview", active: true },
  { icon: FolderKanban, label: "Projects" },
  { icon: ListChecks, label: "Tasks", badge: "3" },
  { icon: Briefcase, label: "Clients" },
  { icon: Receipt, label: "Invoices" },
  { icon: UsersRound, label: "Team" },
];

const KPIS = [
  { label: "Active projects", value: "12", chip: "2 this week", tone: "ok" },
  { label: "Tasks completed", value: "128", chip: "12% vs last week", tone: "ok" },
  { label: "Paid this month", value: "$18,400", chip: "$2,150 outstanding", tone: "muted", spark: true },
];

const TONE = { ok: "bg-success-soft text-success", muted: "bg-surface-muted text-muted-foreground" } as const;

/** Owner dashboard illustration built from the same tokens as the real app. Decorative: callers wrap it in <SampleFrame>. */
export function DashboardMockup({ className, compact }: { className?: string; compact?: boolean }) {
  return (
    <div className={cn("flex overflow-hidden rounded-2xl border border-border bg-background text-left text-foreground shadow-(--shadow-pop)", className)}>
      <div className="hidden w-48 shrink-0 flex-col gap-1 border-r border-sidebar-border bg-sidebar p-3 text-[13px] md:flex">
        <div className="mb-3 flex items-center gap-2 rounded-xl border border-border bg-surface p-2">
          <span className="grid size-7 place-items-center rounded-lg bg-primary text-[11px] font-bold text-primary-foreground">SN</span>
          <span className="flex-1 leading-tight"><span className="block font-semibold">Studio Nine</span><span className="block text-[11px] text-muted-foreground">Pro plan</span></span>
          <ChevronsUpDown className="size-3.5 text-muted-foreground" aria-hidden />
        </div>
        {NAV.map((n) => (
          <div key={n.label} className={cn("relative flex items-center gap-2 rounded-lg px-2.5 py-2 font-medium", n.active ? "bg-sidebar-active text-sidebar-active-foreground" : "text-sidebar-muted")}>
            {n.active ? <span className="absolute -left-3 top-2 bottom-2 w-[3px] rounded-r bg-primary" /> : null}
            <n.icon className="size-4" />{n.label}
            {n.badge ? <span className="ml-auto rounded-full bg-danger-soft px-1.5 text-[11px] font-semibold text-danger">{n.badge}</span> : null}
          </div>
        ))}
      </div>
      <div className="min-w-0 flex-1 space-y-3 p-4">
        <div className="flex items-center gap-2">
          <div className="flex flex-1 items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-xs text-muted-foreground"><Search className="size-3.5" />Search projects, tasks, clients<kbd className="ml-auto rounded border border-border bg-surface-muted px-1.5 font-mono text-[10px]">⌘K</kbd></div>
          <span className="grid size-8 place-items-center rounded-lg border border-border bg-surface text-muted-foreground"><Bell className="size-4" /></span>
        </div>
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-aurora px-4 py-3.5">
          <div>
            <p className="font-display text-xl font-bold leading-tight sm:text-2xl">Good morning, Alex</p>
            <p className="mt-1 text-xs sm:text-sm"><span className="font-semibold underline decoration-primary decoration-2 underline-offset-4">3 overdue tasks</span> need you today.</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground"><Plus className="size-3.5" />New project</span>
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {KPIS.map((k) => (
            <div key={k.label} className={cn("rounded-xl border border-border bg-surface p-3", k.spark && "col-span-2 sm:col-span-1")}>
              <div className="flex items-start justify-between"><p className="text-[11px] text-muted-foreground">{k.label}</p>{k.spark ? <Sparkline className="h-5 w-16" /> : null}</div>
              <p className="mt-1 font-display text-xl font-bold lining-nums sm:text-2xl">{k.value}</p>
              <span className={cn("mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold", TONE[k.tone as keyof typeof TONE])}><ArrowUpRight className="size-3" />{k.chip}</span>
            </div>
          ))}
        </div>
        {compact ? null : (
          <div className="grid gap-2.5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
            <div className="rounded-xl border border-border bg-surface p-3">
              <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold"><Activity className="size-3.5 text-muted-foreground" />Project status</p>
              <div className="flex items-center gap-3"><StatusDonut idPrefix="hero" size={92} /><StatusLegend className="flex-1 text-[11px]" /></div>
            </div>
            <div className="rounded-xl border border-border bg-surface p-3"><p className="mb-2 text-xs font-semibold">Weekly activity</p><WeekBars height={96} /></div>
          </div>
        )}
      </div>
    </div>
  );
}
