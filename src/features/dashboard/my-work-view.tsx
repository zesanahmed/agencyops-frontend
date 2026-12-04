"use client";

import Link from "next/link";
import { AlertTriangle, CheckCircle2, CircleDot, Clock } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { BANNER_LINK, HeroBanner } from "@/components/shared/hero-banner";
import { Skeleton } from "@/components/ui/skeleton";
import { CountUp } from "@/components/motion";
import { useAuth } from "@/features/auth/auth-provider";
import { useOrg } from "@/features/organizations/org-context";
import { firstName, greetingFor } from "./dashboard-metrics";
import { DueSoonCard } from "./due-soon-card";
import { Chip, KpiCard } from "./kpi-cards";
import { FocusCard } from "./my-work-focus-card";
import { MyWorkBoard } from "./my-work-board";
import { summarizeMyWork, workLine, type WorkLine } from "./my-work-metrics";
import { useNow } from "./use-now";
import { useOrgWork } from "./use-org-work";

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function Line({ line }: { line: WorkLine }) {
  if (line.kind === "clear") return <p>You&apos;re all caught up.</p>;
  if (line.kind === "calm") return <p>Nothing is due today. {plural(line.open, "task is", "tasks are")} open and assigned to you.</p>;
  const parts = [
    line.overdue > 0 ? { key: "o", text: plural(line.overdue, "overdue task", "overdue tasks") } : null,
    line.dueToday > 0 ? { key: "d", text: `${line.dueToday} due today` } : null,
  ].filter((p) => p !== null);
  return <p>You have {parts.map((p, i) => <span key={p.key}>{i > 0 ? " and " : ""}<Link href="#focus" className={BANNER_LINK}>{p.text}</Link></span>)}.</p>;
}

/** Team Member home: what needs doing today, what is coming, and every open task on a personal board. */
export function MyWorkView() {
  const { organizationId: o, membershipId, roleLoading } = useOrg();
  const { user } = useAuth();
  const now = useNow();
  // Wait for our own membershipId, then let the backend filter by it.
  const work = useOrgWork(o, { assigneeMembershipId: membershipId, enabled: Boolean(membershipId) });
  const summary = summarizeMyWork(work.tasks, now);
  const loading = roleLoading || Boolean(membershipId && work.isLoading);
  const banner = (children: React.ReactNode) => <HeroBanner title={`${greetingFor(new Date(now).getHours())}${firstName(user?.name) ? `, ${firstName(user?.name)}` : ""}`}>{children}</HeroBanner>;

  if (loading)
    return (
      <div className="space-y-6">
        {banner(<Skeleton className="h-4 w-60 max-w-full" />)}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-36 rounded-xl" />)}</div>
        <Skeleton className="h-60 rounded-xl" />
      </div>
    );
  if (!membershipId) return <div className="space-y-6">{banner(null)}<ErrorState title="Couldn't work out your membership in this organization" /></div>;
  if (work.isError) return <div className="space-y-6">{banner(null)}<ErrorState title="Couldn't load your work" /></div>;
  if (!summary.open.length && !summary.doneCount)
    return (
      <div className="space-y-6">
        {banner(<p>You&apos;re all caught up.</p>)}
        <EmptyState icon={CheckCircle2} title="Nothing assigned to you" description="When a task is assigned to you it will appear here, grouped by where it stands." />
      </div>
    );

  const dueWeek = summary.dueSoon.length + summary.dueToday;
  return (
    <div className="space-y-6">
      {banner(<Line line={workLine(summary)} />)}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Open tasks" value={<CountUp value={summary.open.length} />} chip={<Chip icon={CircleDot} tone="info">Assigned to you</Chip>} />
        <KpiCard label="Overdue" value={<CountUp value={summary.overdue} />} chip={summary.overdue > 0 ? <Chip icon={AlertTriangle} tone="danger">Needs attention</Chip> : <Chip icon={CheckCircle2} tone="success">None overdue</Chip>} />
        <KpiCard label="Due in 7 days" value={<CountUp value={dueWeek} />} chip={<Chip icon={Clock} tone={dueWeek > 0 ? "warning" : "neutral"}>{summary.dueToday > 0 ? `${summary.dueToday} today` : "Coming up"}</Chip>} />
        <KpiCard label="Completed" value={<CountUp value={summary.doneCount} />} chip={<Chip icon={CheckCircle2} tone="success">Done tasks</Chip>} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <FocusCard organizationId={o} tasks={summary.focus} now={now} />
        {summary.dueSoon.length ? <DueSoonCard organizationId={o} tasks={summary.dueSoon.slice(0, 5)} now={now} /> : (
          <div className="rounded-xl border border-border bg-surface p-5 shadow-(--shadow-card)"><h2 className="font-sans text-base font-semibold">Due soon</h2><p className="mt-1 text-sm text-muted-foreground">Nothing else is due in the next 7 days.</p></div>
        )}
      </div>
      {summary.open.length ? <MyWorkBoard organizationId={o} tasks={summary.open} /> : <p className="text-sm text-muted-foreground">No open tasks. Everything assigned to you is done.</p>}
      {work.projectsTruncated ? <p className="text-xs text-muted-foreground">Showing work from your {work.scanned.length} most recent open projects.</p> : null}
    </div>
  );
}
