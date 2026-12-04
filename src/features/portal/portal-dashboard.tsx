"use client";

import Link from "next/link";
import { CheckCircle2, FolderKanban, ListChecks } from "lucide-react";
import { BANNER_LINK, HeroBanner } from "@/components/shared/hero-banner";
import { ProgressRing } from "@/components/shared/progress-ring";
import { Skeleton } from "@/components/ui/skeleton";
import { firstName, greetingFor, isInvoiceOverdue } from "@/features/dashboard/dashboard-metrics";
import { DashCard } from "@/features/dashboard/dash-card";
import { useNow } from "@/features/dashboard/use-now";
import { InvoiceStatusBadge } from "@/features/invoices/invoice-status-badge";
import { formatMoney } from "@/lib/money";
import type { Invoice } from "@/types/domain";
import { usePortalAuth } from "./portal-auth-provider";
import { usePortalInvoices, usePortalProjects } from "./hooks";
import { PortalProjectsView } from "./portal-projects-view";

function Stat({ icon: Icon, label, value }: { icon: typeof FolderKanban; label: string; value: number | string }) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-border bg-surface p-4">
      <span className="flex size-9 items-center justify-center rounded-md bg-primary-soft text-primary"><Icon className="size-4" aria-hidden /></span>
      <div><p className="text-xl font-semibold tabular-nums">{value}</p><p className="text-xs text-muted-foreground">{label}</p></div>
    </div>
  );
}

/** Amounts are only added when every invoice shares one currency; otherwise the count stands alone. */
const sumIfSingleCurrency = (list: Invoice[]) => (list.length && list.every((i) => i.currency === list[0].currency) ? formatMoney(list.reduce((n, i) => n + i.totalCents, 0), list[0].currency) : null);

/** Client portal home: a softer greeting banner, overall progress ring, invoice status and the shared projects. */
export function PortalDashboard() {
  const { contact } = usePortalAuth();
  const now = useNow();
  const q = usePortalProjects();
  const invoices = usePortalInvoices({ page: 1, limit: 50 });
  const list = invoices.data?.items ?? [];
  const awaiting = list.filter((i) => i.status === "OPEN");
  const paid = list.filter((i) => i.status === "PAID");
  const late = awaiting.filter((i) => isInvoiceOverdue(i, now)).length;
  const awaitingTotal = sumIfSingleCurrency(awaiting);
  const projects = q.data ?? [];
  const active = projects.filter((p) => p.status === "ACTIVE").length;
  const tasksDone = projects.reduce((n, p) => n + p.progress.completedTasks, 0);
  const tasksTotal = projects.reduce((n, p) => n + p.progress.totalTasks, 0);
  const pct = tasksTotal ? (tasksDone / tasksTotal) * 100 : 0;
  const name = firstName(contact?.name);

  return (
    <div className="space-y-6">
      <HeroBanner soft title={`${greetingFor(new Date(now).getHours())}${name ? `, ${name}` : ""}`}>
        {awaiting.length ? (
          <Link href="/client/invoices" className={`${BANNER_LINK} inline-block`}>
            <span>{awaiting.length} {awaiting.length === 1 ? "invoice is" : "invoices are"} awaiting payment</span>
            {awaitingTotal ? <span> · {awaitingTotal}</span> : null}
            {late ? <span> · {late} overdue</span> : null}
          </Link>
        ) : <p>Here&apos;s where your work with {contact?.organizationName ?? "your agency"} stands.</p>}
      </HeroBanner>

      {q.isLoading ? <Skeleton className="h-44 rounded-xl" role="status" aria-label="Loading summary" />
        : q.isSuccess && projects.length ? (
          <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr] lg:items-start">
            <DashCard id="overall-h" title="Overall progress" subtitle={`Across ${projects.length === 1 ? "your shared project" : `${projects.length} shared projects`}`}>
              <div className="flex flex-wrap items-center gap-x-8 gap-y-5">
                <ProgressRing percent={pct} label="Overall progress" caption="complete" />
                <div className="grid min-w-52 flex-1 gap-3">
                  <Stat icon={FolderKanban} label={active === 1 ? "active project" : "active projects"} value={active} />
                  <Stat icon={CheckCircle2} label="tasks completed" value={tasksDone} />
                  <Stat icon={ListChecks} label="tasks in total" value={tasksTotal} />
                </div>
              </div>
            </DashCard>
            {awaiting.length || paid.length ? (
              <DashCard id="invoice-h" title="Invoices" subtitle="Sent to you by your agency" action={<Link href="/client/invoices" className="text-sm text-primary hover:underline">View all</Link>}>
                <ul className="space-y-3 text-sm">
                  {([["OPEN", awaiting], ["PAID", paid]] as const).filter(([, l]) => l.length).map(([status, l]) => (
                    <li key={status} className="flex items-center gap-3">
                      <InvoiceStatusBadge status={status} />
                      <span className="tabular-nums text-muted-foreground">{l.length} {l.length === 1 ? "invoice" : "invoices"}</span>
                      <span className="ml-auto font-medium tabular-nums">{sumIfSingleCurrency(l)}</span>
                    </li>
                  ))}
                </ul>
                {invoices.data && invoices.data.meta.total > list.length ? <p className="mt-3 text-xs text-muted-foreground">Based on your latest {list.length} invoices.</p> : null}
              </DashCard>
            ) : null}
          </div>
        ) : null}

      <section aria-labelledby="projects-h">
        <div className="mb-3 flex items-baseline justify-between"><h2 id="projects-h" className="font-sans text-base font-semibold">Your projects</h2><Link href="/client/projects" className="text-sm text-primary hover:underline">See all</Link></div>
        <PortalProjectsView limit={4} />
      </section>
    </div>
  );
}
