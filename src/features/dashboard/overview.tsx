"use client";

import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  FolderKanban,
} from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { CountUp, Reveal, Stagger } from "@/components/motion";
import { useAuth } from "@/features/auth/auth-provider";
import { Can, useOrg } from "@/features/organizations/org-context";
import { CreateProjectDialog } from "@/features/projects/project-form-dialog";
import { formatMoney } from "@/lib/money";
import { cn } from "@/lib/utils";
import { DashCard } from "./dash-card";
import {
  becameOverdueToday,
  countOverdueInvoices,
  dueSoonTasks,
  firstName,
  moneyMetrics,
  newThisWeek,
  overdueTasks,
  statusBreakdown,
  sumTaskCounts,
  weeklyActivity,
} from "./dashboard-metrics";
import {
  ACTIVITY_LIMIT,
  INVOICE_LIMIT,
  useDashboardActivity,
  useDashboardClients,
  useDashboardInvoices,
} from "./dashboard-queries";
import { DueSoonCard } from "./due-soon-card";
import { GreetingBanner } from "./greeting-banner";
import { Chip, KpiCard, Sparkline } from "./kpi-cards";
import { ProjectStatusCard } from "./project-status-card";
import { RecentActivityCard } from "./recent-activity-card";
import { RecentInvoicesCard } from "./recent-invoices-card";
import { useNow } from "./use-now";
import { useOrgWork } from "./use-org-work";
import { WeeklyActivityCard } from "./weekly-activity-card";

const money = (cents: number, currency: string) =>
  formatMoney(cents, currency).replace(/\.00$/, "");

/** Owner / manager dashboard. Every figure comes from existing endpoints; widgets the caller may not read are left out. */
export function Overview() {
  const { organizationId: o } = useOrg();
  const { user } = useAuth();
  const work = useOrgWork(o);
  const invoicesQ = useDashboardInvoices();
  const activityQ = useDashboardActivity();
  const invoices = invoicesQ.data?.items ?? [];
  const clientsQ = useDashboardClients(invoices.length > 0);
  const now = useNow();

  const invoicesPending = invoicesQ.allowed && invoicesQ.isLoading;
  const topTasks = work.tasks.filter((t) => !t.parentTaskId);
  const lateTasks = overdueTasks(topTasks, now).length;
  const lateInvoices = countOverdueInvoices(invoices, now);
  const banner = (action?: React.ReactNode) => (
    <GreetingBanner
      name={firstName(user?.name)}
      hour={new Date(now).getHours()}
      organizationId={o}
      overdueTasks={lateTasks}
      overdueInvoices={lateInvoices}
      ready={!work.isLoading && !invoicesPending}
      action={action}
    />
  );

  if (work.isLoading)
    return (
      <div className="space-y-6">
        {banner()}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-36 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-72 rounded-xl" />
      </div>
    );
  if (work.isError)
    return (
      <div className="space-y-6">
        {banner()}
        <ErrorState title="Couldn't load the overview" />
      </div>
    );
  if (!work.totalProjects)
    return (
      <div className="space-y-6">
        {banner()}
        <EmptyState
          icon={FolderKanban}
          title="Start with a project"
          description="Your overview fills in as projects and tasks are created: what's active, what's overdue, what's next."
          action={
            <Can permission="project:create">
              <CreateProjectDialog />
            </Can>
          }
        />
      </div>
    );

  const projectNames = new Map(work.projects.map((p) => [p.id, p.name]));
  const breakdown = statusBreakdown(work.projects);
  const active = breakdown.items.find((i) => i.status === "ACTIVE")?.count ?? 0;
  const fresh = newThisWeek(work.projects, now);
  const reported = sumTaskCounts(work.projects);
  const doneCount = reported
    ? reported.DONE
    : topTasks.filter((t) => t.status === "DONE").length;
  const allCount = reported
    ? Object.values(reported).reduce((a, b) => a + b, 0)
    : topTasks.length;
  const donePct = allCount ? Math.round((doneCount / allCount) * 100) : 0;
  const turnedToday = becameOverdueToday(topTasks, now);
  const m = moneyMetrics(invoices, now);
  const dueSoon = dueSoonTasks(topTasks, now).slice(0, 5);
  const recentInvoices = [...invoices]
    .filter((i) => i.status !== "VOID")
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5);
  const activity = activityQ.data?.items ?? [];
  // The right-hand column exists while activity loads and once it has loaded; with no permission or an error the left column takes the full width.
  const sideActivity = activityQ.allowed && !activityQ.isError;

  const kpis = [
    <KpiCard
      key="active"
      label="Active projects"
      value={<CountUp value={active} />}
      chip={
        fresh > 0 ? (
          <Chip tone="success" icon={ArrowUpRight}>
            {fresh} new this week
          </Chip>
        ) : (
          <Chip icon={Clock}>No new projects this week</Chip>
        )
      }
    />,
    <KpiCard
      key="done"
      label="Tasks completed"
      value={<CountUp value={doneCount} />}
      chip={
        <Chip icon={CheckCircle2}>
          {allCount
            ? `${donePct}% of ${reported ? "all" : "open-project"} tasks`
            : "No tasks yet"}
        </Chip>
      }
    />,
    <KpiCard
      key="late"
      label="Overdue tasks"
      value={<CountUp value={lateTasks} />}
      chip={
        lateTasks === 0 ? (
          <Chip tone="success" icon={CheckCircle2}>
            All on track
          </Chip>
        ) : turnedToday > 0 ? (
          <Chip tone="danger" icon={AlertTriangle}>
            {turnedToday} new today
          </Chip>
        ) : (
          <Chip icon={Clock}>None new today</Chip>
        )
      }
    />,
    ...(m
      ? [
          <KpiCard
            key="paid"
            label="Paid this month"
            value={money(m.paidThisMonthCents, m.currency)}
            aside={
              m.monthly.some((x) => x.cents > 0) ? (
                <Sparkline values={m.monthly.map((x) => x.cents)} />
              ) : undefined
            }
            chip={
              <Chip icon={Clock}>
                {m.outstandingCents
                  ? `${money(m.outstandingCents, m.currency)} outstanding`
                  : "Nothing outstanding"}
              </Chip>
            }
          />,
        ]
      : []),
  ];

  const notes = [
    work.projectsTruncated || work.tasksTruncated
      ? `Task figures cover ${work.projectsTruncated ? `your ${work.scanned.length} most recent open projects` : "open projects"}${work.tasksTruncated ? ", counting up to 100 tasks per project" : ""}.`
      : "",
    work.totalProjects > work.projects.length
      ? `Project figures cover your ${work.projects.length} most recent projects.`
      : "",
    m?.mixedCurrencies
      ? `Money figures show ${m.currency.toUpperCase()} only: your invoices use more than one currency.`
      : "",
    invoicesQ.data && invoicesQ.data.meta.total > INVOICE_LIMIT
      ? `Invoice figures cover your ${INVOICE_LIMIT} most recent invoices.`
      : "",
  ].filter(Boolean);

  return (
    <div className="space-y-6">
      <Reveal>
        {banner(
          <Can permission="project:create">
            <CreateProjectDialog />
          </Can>,
        )}
      </Reveal>
      <Stagger
        className={
          kpis.length === 4
            ? "grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
            : "grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        }
      >
        {kpis}
      </Stagger>

      {/* Left: Project status above Weekly activity, each full width of the column. Right: Recent activity, unchanged. */}
      <Reveal className={cn("grid gap-4", sideActivity && "lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,2.3fr)_minmax(0,1fr)]")}>
        <div className="grid content-start gap-4">
          <ProjectStatusCard breakdown={breakdown} />
          {activityQ.allowed ? (
            activityQ.isLoading ? (
              <Skeleton className="h-72 rounded-xl" />
            ) : activityQ.isError ? (
              <DashCard id="weekly-h" title="Weekly activity">
                <ErrorState error={activityQ.error} onRetry={() => activityQ.refetch()} title="Couldn't load activity" />
              </DashCard>
            ) : (
              <WeeklyActivityCard week={weeklyActivity(activity, now, ACTIVITY_LIMIT)} />
            )
          ) : null}
        </div>
        {sideActivity ? (
          activityQ.isLoading ? (
            <Skeleton className="h-72 rounded-xl lg:h-full" />
          ) : (
            <RecentActivityCard organizationId={o} items={activity.slice(0, 5)} projectNames={projectNames} now={now} />
          )
        ) : null}
      </Reveal>

      {invoicesQ.allowed ? (
        invoicesQ.isLoading ? (
          <Skeleton className="h-64 rounded-xl" />
        ) : invoicesQ.isError ? (
          <ErrorState
            error={invoicesQ.error}
            onRetry={() => invoicesQ.refetch()}
            title="Couldn't load invoices"
          />
        ) : recentInvoices.length ? (
          <Reveal>
            <RecentInvoicesCard
              organizationId={o}
              invoices={recentInvoices}
              clientNames={
                new Map((clientsQ.data?.items ?? []).map((c) => [c.id, c.name]))
              }
              now={now}
            />
          </Reveal>
        ) : null
      ) : null}

      {dueSoon.length ? (
        <Reveal>
          <DueSoonCard organizationId={o} tasks={dueSoon} now={now} />
        </Reveal>
      ) : null}
      {notes.length ? (
        <p className="text-xs text-muted-foreground">{notes.join(" ")}</p>
      ) : null}
    </div>
  );
}
