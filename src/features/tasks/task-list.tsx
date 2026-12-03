"use client";

import Link from "next/link";
import { ListChecks, SearchX } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Pagination } from "@/components/shared/pagination";
import { PriorityBadge, TaskStatusBadge } from "@/components/shared/status-badge";
import { useMemberDirectory } from "@/features/members/use-member-directory";
import { Can, useOrg } from "@/features/organizations/org-context";
import { useSprints, useTasks } from "@/features/projects/hooks";
import { taskSchedule } from "@/features/projects/project-metrics";
import { ScheduleBadge } from "@/features/projects/project-schedule-badge";
import { useUrlState } from "@/hooks/use-url-state";
import { formatCalendarDate } from "@/lib/format";
import { CreateTaskDialog } from "./task-form-dialog";
import { TaskBoard } from "./task-board";
import { FILTER_PARAMS, SORTS, TaskToolbar } from "./task-toolbar";

export function TaskListView({ projectId }: { projectId: string }) {
  const { organizationId } = useOrg();
  const directory = useMemberDirectory(organizationId);
  const sprints = useSprints(organizationId, projectId);
  const { get, set, page } = useUrlState();
  const [status, priority, search, sprint, assignee] = FILTER_PARAMS.map((k) => get(k));
  const sort = SORTS.some((s) => s.value === get("sort")) ? get("sort") : SORTS[0].value;
  const [sortBy, sortOrder] = sort.split(":") as [string, "asc" | "desc"];
  const { data, isLoading, isError, error, refetch } = useTasks(organizationId, projectId, {
    page, limit: 20, status, priority, search, sprintId: sprint, assigneeMembershipId: assignee, sortBy, sortOrder,
  });
  const sprintName = new Map((sprints.data?.items ?? []).map((s) => [s.id, s.name]));
  const filtered = FILTER_PARAMS.some((k) => get(k));

  return (
    <div className="space-y-4">
      <TaskToolbar projectId={projectId} view="list" />

      {isLoading ? (
        <div className="space-y-2">{Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-14" />)}</div>
      ) : isError ? (
        <ErrorState error={error} onRetry={() => refetch()} title="Couldn't load tasks" />
      ) : !data?.items.length ? (
        filtered ? (
          <EmptyState icon={SearchX} title="No tasks match" description="Adjust the filters or search to see more work."
            action={<Button variant="secondary" onClick={() => set(Object.fromEntries(FILTER_PARAMS.map((k) => [k, ""])))}>Clear filters</Button>} />
        ) : (
          <EmptyState icon={ListChecks} title="No tasks yet" description="Break the project into tasks so the team knows what to do next." action={<Can permission="task:create"><CreateTaskDialog projectId={projectId} /></Can>} />
        )
      ) : (
        <>
          <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
            {data.items.filter((t) => !t.parentTaskId).map((t) => {
              const schedule = taskSchedule(t);
              const sprintLabel = t.sprintId ? sprintName.get(t.sprintId) : undefined;
              return (
                <li key={t.id}>
                  <Link href={`/organizations/${organizationId}/projects/${projectId}/tasks/${t.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 hover:bg-surface-muted">
                    <span className="min-w-0 flex-1 basis-56">
                      <span className="block truncate text-sm font-medium">{t.title}</span>
                      {sprintLabel || t.dueDate ? (
                        <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                          {sprintLabel ? <span>{sprintLabel}</span> : null}
                          {t.dueDate ? <span>Due {formatCalendarDate(t.dueDate)}</span> : null}
                          <ScheduleBadge schedule={schedule} />
                        </span>
                      ) : null}
                    </span>
                    <PriorityBadge priority={t.priority} />
                    <TaskStatusBadge status={t.status} />
                    {t.assigneeMembershipId ? <Avatar name={directory.nameOf(t.assigneeMembershipId)} size="sm" /> : <span className="w-6 text-center text-xs text-muted-foreground" aria-label="Unassigned">—</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
          <Pagination meta={data.meta} />
        </>
      )}
    </div>
  );
}

/** The Tasks tab: the board by default, the paginated list with `?view=list`. */
export function TaskList({ projectId }: { projectId: string }) {
  const { get } = useUrlState();
  return get("view") === "list" ? <TaskListView projectId={projectId} /> : <TaskBoard projectId={projectId} />;
}
