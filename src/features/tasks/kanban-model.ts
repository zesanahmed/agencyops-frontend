import { TASK_STATUSES, type Task, type TaskStatus } from "@/types/domain";

/** The backend's maximum page size: the board loads one page and says so when the project has more tasks. */
export const BOARD_LIMIT = 100;

export const isTaskStatus = (v: unknown): v is TaskStatus => typeof v === "string" && (TASK_STATUSES as readonly string[]).includes(v);

/** Top-level tasks grouped by status, keeping the incoming order inside each column. Subtasks never appear on the board. */
export function groupByStatus(tasks: Task[]): Record<TaskStatus, Task[]> {
  const groups = Object.fromEntries(TASK_STATUSES.map((s) => [s, [] as Task[]])) as Record<TaskStatus, Task[]>;
  for (const t of tasks) if (!t.parentTaskId) groups[t.status].push(t);
  return groups;
}

/** Same list with one task's status changed (used for the optimistic update). Returns the input when nothing changes. */
export function withStatus(tasks: Task[], id: string, status: TaskStatus): Task[] {
  const current = tasks.find((t) => t.id === id);
  if (!current || current.status === status) return tasks;
  return tasks.map((t) => (t.id === id ? { ...t, status } : t));
}

/** Applies a status move to a cached `{ items, meta }` page; anything else is returned untouched. */
export function movePage<P>(page: P, id: string, status: TaskStatus): P {
  const p = page as { items?: Task[] } | undefined;
  if (!p || !Array.isArray(p.items)) return page;
  const items = withStatus(p.items, id, status);
  return items === p.items ? page : ({ ...p, items } as P);
}
