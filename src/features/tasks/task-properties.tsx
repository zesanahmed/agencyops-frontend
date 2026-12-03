"use client";

import { Select } from "@/components/ui/input";
import { TASK_PRIORITIES, TASK_STATUSES, statusLabel } from "@/components/shared/status-badge";
import { useMemberDirectory } from "@/features/members/use-member-directory";
import { useOrg } from "@/features/organizations/org-context";
import { useSprints } from "@/features/projects/hooks";
import { formatCalendarDate } from "@/lib/format";
import type { Task } from "@/types/domain";
import { useUpdateTask } from "./hooks";
import { TaskClientVisibility } from "./task-client-visibility";
import { TaskCollaborators } from "./task-collaborators";
import { TaskField } from "./task-field";

/** Status, priority, assignee, sprint, dates, collaborators and client visibility. Shared by the task page and the task sheet. */
export function TaskProperties({ projectId, task: t }: { projectId: string; task: Task }) {
  const { organizationId: o, can } = useOrg();
  const sprints = useSprints(o, projectId);
  const update = useUpdateTask(o, projectId, t.id);
  const members = useMemberDirectory(o);
  const editable = can("task:update");
  const busy = update.isPending;
  // A finished sprint is history: not offered for new work, but still shown if this task already belongs to it.
  const sprintOptions = (sprints.data?.items ?? []).filter((s) => s.status !== "COMPLETED" || s.id === t.sprintId);

  return (
    <>
      <TaskField label="Status">
        <Select aria-label="Status" disabled={!editable || busy} value={t.status} onChange={(e) => update.mutate({ status: e.target.value })}>
          {TASK_STATUSES.map((s) => <option key={s} value={s}>{statusLabel.task(s)}</option>)}
        </Select>
      </TaskField>
      <TaskField label="Priority">
        <Select aria-label="Priority" disabled={!editable || busy} value={t.priority} onChange={(e) => update.mutate({ priority: e.target.value })}>
          {TASK_PRIORITIES.map((s) => <option key={s} value={s}>{statusLabel.priority(s)}</option>)}
        </Select>
      </TaskField>
      <TaskField label="Assignee">
        <Select aria-label="Assignee" disabled={!editable || busy} value={t.assigneeMembershipId ?? ""} onChange={(e) => update.mutate({ assigneeMembershipId: e.target.value || null })}>
          <option value="">Unassigned</option>
          {members.list.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
        </Select>
      </TaskField>
      <TaskField label="Sprint">
        <Select aria-label="Sprint" disabled={!editable || busy} value={t.sprintId ?? ""} onChange={(e) => update.mutate({ sprintId: e.target.value || null })}>
          <option value="">No sprint (backlog)</option>
          {sprintOptions.map((s) => <option key={s.id} value={s.id}>{s.name}{s.status === "ACTIVE" ? " (active)" : ""}</option>)}
        </Select>
      </TaskField>
      <TaskField label="Dates">
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
          <dt className="text-muted-foreground">Start</dt><dd>{formatCalendarDate(t.startDate)}</dd>
          <dt className="text-muted-foreground">Due</dt><dd>{formatCalendarDate(t.dueDate)}</dd>
        </dl>
      </TaskField>
      <TaskCollaborators projectId={projectId} taskId={t.id} />
      <TaskClientVisibility key={t.id} projectId={projectId} taskId={t.id} initial={t.clientVisible} />
    </>
  );
}
