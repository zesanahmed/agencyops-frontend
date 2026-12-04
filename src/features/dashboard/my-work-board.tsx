"use client";

import { useRouter } from "next/navigation";
import { TaskStatusBadge, statusLabel } from "@/components/shared/status-badge";
import { TaskCardBody } from "@/features/tasks/task-board-card";
import { cn } from "@/lib/utils";
import type { TaskStatus } from "@/types/domain";
import { BOARD_STATUSES } from "./my-work-metrics";
import { taskHref } from "./my-work-focus-card";
import type { OrgWorkTask } from "./use-org-work";

/**
 * Your open tasks across projects, one column per status. Read-only on purpose: a move is saved per project, so
 * a card opens its project's task panel, where the status can be changed. Cards inside a column keep the API order.
 */
export function MyWorkBoard({ organizationId, tasks }: { organizationId: string; tasks: OrgWorkTask[] }) {
  const router = useRouter();
  const columns: Record<string, OrgWorkTask[]> = Object.fromEntries(BOARD_STATUSES.map((s) => [s, tasks.filter((t) => t.status === s)]));
  return (
    <section aria-labelledby="board-h" className="space-y-3">
      <div><h2 id="board-h" className="font-sans text-base font-semibold">My board</h2><p className="text-xs text-muted-foreground">Open tasks assigned to you. Open a card to change its status.</p></div>
      <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0" data-testid="my-board">
        {BOARD_STATUSES.map((s: TaskStatus) => (
          <section key={s} aria-label={`${statusLabel.task(s)}, ${columns[s].length} ${columns[s].length === 1 ? "task" : "tasks"}`} className={cn("flex w-72 shrink-0 snap-start flex-col rounded-lg border border-border bg-surface-muted/60 lg:w-auto lg:min-w-44 lg:flex-1")}>
            <header className="flex items-center justify-between gap-2 px-3 py-2.5"><TaskStatusBadge status={s} /><span className="text-xs font-medium tabular-nums text-muted-foreground" aria-hidden>{columns[s].length}</span></header>
            <ul className="flex min-h-24 flex-1 flex-col gap-2 px-2 pb-2">
              {columns[s].map((t) => (
                <li key={t.id}><TaskCardBody task={t} eyebrow={t.projectName} hideAssignee onOpen={() => router.push(taskHref(organizationId, t))} className="transition-transform hover:-translate-y-0.5 hover:border-border-strong" /></li>
              ))}
              {columns[s].length === 0 ? <li aria-hidden className="flex flex-1 items-center justify-center rounded-md border border-dashed border-border-strong px-2 py-6 text-center text-xs text-muted-foreground">No tasks</li> : null}
            </ul>
          </section>
        ))}
      </div>
    </section>
  );
}
