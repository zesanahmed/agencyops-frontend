"use client";

import { KanbanSquare, List } from "lucide-react";
import { Select } from "@/components/ui/input";
import { FilterSelect } from "@/components/shared/filter-select";
import { SearchInput } from "@/components/shared/search-input";
import { TASK_PRIORITIES, TASK_STATUSES, statusLabel } from "@/components/shared/status-badge";
import { useMemberDirectory } from "@/features/members/use-member-directory";
import { Can, useOrg } from "@/features/organizations/org-context";
import { useSprints } from "@/features/projects/hooks";
import { useUrlState } from "@/hooks/use-url-state";
import { cn } from "@/lib/utils";
import { CreateTaskDialog } from "./task-form-dialog";

export type TaskView = "board" | "list";
export const SORTS = [
  { value: "createdAt:desc", label: "Newest first" },
  { value: "createdAt:asc", label: "Oldest first" },
  { value: "dueDate:asc", label: "Due soonest" },
  { value: "priority:desc", label: "Priority (highest first)" },
] as const;
export const FILTER_PARAMS = ["status", "priority", "search", "sprint", "assignee"] as const;

/** Search, filters, sort, view switch and "New task". The board has no status filter (columns are statuses) and a fixed order. */
export function TaskToolbar({ projectId, view }: { projectId: string; view: TaskView }) {
  const { organizationId, membershipId: me } = useOrg();
  const directory = useMemberDirectory(organizationId);
  const sprints = useSprints(organizationId, projectId);
  const { get, set } = useUrlState();
  const sort = SORTS.some((s) => s.value === get("sort")) ? get("sort") : SORTS[0].value;

  return (
    <div className="flex flex-col gap-2 lg:flex-row lg:flex-wrap lg:items-center">
      <SearchInput placeholder="Search tasks…" label="Search tasks" />
      {view === "list" ? <FilterSelect param="status" label="Filter by status" allLabel="All statuses" options={TASK_STATUSES.map((s) => ({ value: s, label: statusLabel.task(s) }))} /> : null}
      <FilterSelect param="priority" label="Filter by priority" allLabel="All priorities" options={TASK_PRIORITIES.map((s) => ({ value: s, label: statusLabel.priority(s) }))} />
      <FilterSelect param="sprint" label="Filter by sprint" allLabel="All sprints" options={(sprints.data?.items ?? []).map((s) => ({ value: s.id, label: s.name }))} />
      <FilterSelect param="assignee" label="Filter by assignee" allLabel="Everyone"
        options={[...(me ? [{ value: me, label: "Assigned to me" }] : []), ...directory.list.filter((m) => m.id !== me).map((m) => ({ value: m.id, label: m.name }))]} />
      {view === "list" ? (
        <Select aria-label="Sort tasks" value={sort} onChange={(e) => set({ sort: e.target.value === SORTS[0].value ? "" : e.target.value })} className="w-auto min-w-40">
          {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </Select>
      ) : null}
      <div className="flex items-center gap-2 lg:ml-auto">
        <div role="group" aria-label="Task view" className="inline-flex rounded-md border border-border bg-surface p-0.5">
          {([["board", "Board", KanbanSquare], ["list", "List", List]] as const).map(([value, label, Icon]) => (
            <button key={value} type="button" aria-pressed={view === value} onClick={() => set({ view: value === "board" ? "" : value, status: "", sort: "" })}
              className={cn("inline-flex h-8 items-center gap-1.5 rounded-sm px-2.5 text-sm font-medium", view === value ? "bg-primary-soft text-primary" : "text-muted-foreground hover:text-foreground")}>
              <Icon className="size-4" aria-hidden />{label}
            </button>
          ))}
        </div>
        <Can permission="task:create"><CreateTaskDialog projectId={projectId} /></Can>
      </div>
    </div>
  );
}
