import { taskSchedule } from "@/features/projects/project-metrics";
import { TASK_STATUSES, type Task, type TaskStatus } from "@/types/domain";

/** Statuses shown as columns on the personal board. DONE is a count, not a column. */
export const BOARD_STATUSES: TaskStatus[] = TASK_STATUSES.filter((s) => s !== "DONE");

const byDue = (a: Pick<Task, "dueDate">, b: Pick<Task, "dueDate">) => (a.dueDate ?? "").localeCompare(b.dueDate ?? "");

export interface MyWorkSummary<T> {
  open: T[];
  doneCount: number;
  /** Overdue first (oldest due date first), then tasks due today. */
  focus: T[];
  overdue: number;
  dueToday: number;
  /** Due in 1 to 7 days, soonest first. */
  dueSoon: T[];
}

/** Subtasks are left out: the list shows the work items people plan around. */
export function summarizeMyWork<T extends Pick<Task, "status" | "dueDate" | "parentTaskId">>(tasks: T[], now: number): MyWorkSummary<T> {
  const top = tasks.filter((t) => !t.parentTaskId);
  const open = top.filter((t) => t.status !== "DONE");
  const withSchedule = open.map((t) => ({ t, s: taskSchedule(t, now) }));
  const overdue = withSchedule.filter((x) => x.s.state === "overdue").map((x) => x.t).sort(byDue);
  const today = withSchedule.filter((x) => x.s.daysLeft === 0).map((x) => x.t);
  const dueSoon = withSchedule.filter((x) => x.s.state === "due-soon" && (x.s.daysLeft ?? 0) > 0).map((x) => x.t).sort(byDue);
  return { open, doneCount: top.length - open.length, focus: [...overdue, ...today], overdue: overdue.length, dueToday: today.length, dueSoon };
}

export type WorkLine =
  | { kind: "attention"; overdue: number; dueToday: number }
  | { kind: "calm"; open: number }
  | { kind: "clear" };

/** What the banner says: what needs you today, else how much is open, else "all caught up". */
export function workLine(s: Pick<MyWorkSummary<unknown>, "overdue" | "dueToday"> & { open: unknown[] }): WorkLine {
  if (s.overdue > 0 || s.dueToday > 0) return { kind: "attention", overdue: s.overdue, dueToday: s.dueToday };
  if (s.open.length > 0) return { kind: "calm", open: s.open.length };
  return { kind: "clear" };
}
