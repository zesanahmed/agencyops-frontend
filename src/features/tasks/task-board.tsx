"use client";

import { useMemo, useState } from "react";
import { DndContext, DragOverlay, KeyboardSensor, MouseSensor, TouchSensor, pointerWithin, rectIntersection, useDraggable, useDroppable, useSensor, useSensors, type Announcements, type CollisionDetection, type DragEndEvent, type DragStartEvent } from "@dnd-kit/core";
import { useReducedMotion } from "motion/react";
import { KanbanSquare, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { TASK_STATUSES, TaskStatusBadge, statusLabel } from "@/components/shared/status-badge";
import { useMemberDirectory } from "@/features/members/use-member-directory";
import { Can, useOrg } from "@/features/organizations/org-context";
import { useTasks } from "@/features/projects/hooks";
import { useUrlState } from "@/hooks/use-url-state";
import { cn } from "@/lib/utils";
import type { Task, TaskStatus } from "@/types/domain";
import { useMoveTask } from "./hooks";
import { BOARD_LIMIT, groupByStatus, isTaskStatus } from "./kanban-model";
import { CreateTaskDialog } from "./task-form-dialog";
import { TaskCardBody, gripIcon } from "./task-board-card";
import { TaskSheet } from "./task-sheet";
import { TaskToolbar } from "./task-toolbar";

const BOARD_FILTERS = ["priority", "search", "sprint", "assignee"] as const;

// Columns are the drop targets; pointer position decides, with the dragged card's rectangle as the keyboard/touch fallback.
const collide: CollisionDetection = (args) => {
  const hits = pointerWithin(args);
  return hits.length ? hits : rectIntersection(args);
};

function BoardCard({ task, assigneeName, canMove, onOpen }: { task: Task; assigneeName?: string; canMove: boolean; onOpen: () => void }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, isDragging } = useDraggable({ id: task.id, disabled: !canMove });
  const handle = canMove ? (
    // Keyboard drag starts from the handle only (Space/Enter); the title button stays a plain button that opens the task.
    <button type="button" ref={setActivatorNodeRef} {...attributes} aria-label={`Move task: ${task.title}`}
      className="-mr-1 shrink-0 cursor-grab rounded-sm p-0.5 text-muted-foreground hover:bg-surface-muted hover:text-foreground active:cursor-grabbing">{gripIcon}</button>
  ) : null;
  return (
    <li ref={setNodeRef} {...(canMove ? listeners : {})} className={cn("touch-manipulation", isDragging && "opacity-40")}>
      <TaskCardBody task={task} assigneeName={assigneeName} onOpen={onOpen} handle={handle}
        className="transition-transform hover:-translate-y-0.5 hover:border-border-strong" />
    </li>
  );
}

function Column({ status, tasks, canMove, nameOf, onOpen, dragging }: {
  status: TaskStatus; tasks: Task[]; canMove: boolean; nameOf: (id: string) => string; onOpen: (id: string) => void; dragging: boolean;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status, disabled: !canMove });
  const label = statusLabel.task(status);
  return (
    <section aria-label={`${label}, ${tasks.length} ${tasks.length === 1 ? "task" : "tasks"}`}
      className={cn("flex w-72 shrink-0 snap-start flex-col rounded-lg border bg-surface-muted/60 lg:w-auto lg:min-w-44 lg:flex-1", isOver ? "border-primary ring-2 ring-primary/30" : "border-border")}>
      <header className="flex items-center justify-between gap-2 px-3 py-2.5">
        <TaskStatusBadge status={status} />
        <span className="text-xs font-medium tabular-nums text-muted-foreground" aria-hidden>{tasks.length}</span>
      </header>
      <ul ref={setNodeRef} className="flex min-h-24 flex-1 flex-col gap-2 px-2 pb-2">
        {tasks.map((t) => <BoardCard key={t.id} task={t} canMove={canMove} assigneeName={t.assigneeMembershipId ? (t.assignee?.name ?? nameOf(t.assigneeMembershipId)) : undefined} onOpen={() => onOpen(t.id)} />)}
        {tasks.length === 0 ? (
          <li aria-hidden className={cn("flex flex-1 items-center justify-center rounded-md border border-dashed px-2 py-6 text-center text-xs text-muted-foreground", dragging && canMove ? "border-primary text-primary" : "border-border-strong")}>
            {dragging && canMove ? "Drop here" : "No tasks"}
          </li>
        ) : null}
      </ul>
    </section>
  );
}

export function TaskBoard({ projectId }: { projectId: string }) {
  const { organizationId: o, can } = useOrg();
  const directory = useMemberDirectory(o);
  const { get, set } = useUrlState();
  const reduced = useReducedMotion();
  const [priority, search, sprint, assignee] = BOARD_FILTERS.map((k) => get(k));
  const { data, isLoading, isError, error, refetch } = useTasks(o, projectId, {
    page: 1, limit: BOARD_LIMIT, priority, search, sprintId: sprint, assigneeMembershipId: assignee, sortBy: "priority", sortOrder: "desc",
  });
  const move = useMoveTask(o, projectId);
  const [activeId, setActiveId] = useState<string | null>(null);
  const canMove = can("task:update");
  const groups = useMemo(() => groupByStatus(data?.items ?? []), [data]);
  const byId = useMemo(() => new Map((data?.items ?? []).map((t) => [t.id, t])), [data]);
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }),
    useSensor(KeyboardSensor),
  );
  const filtered = BOARD_FILTERS.some((k) => get(k));
  const taskId = get("task");
  const active = activeId ? byId.get(activeId) : undefined;
  const nameOf = (id: string) => directory.nameOf(id);

  const columnName = (id: unknown) => (isTaskStatus(id) ? statusLabel.task(id) : "a column");
  const announcements: Announcements = {
    onDragStart: ({ active: a }) => `Picked up ${byId.get(String(a.id))?.title ?? "task"}.`,
    onDragOver: ({ active: a, over }) => (over ? `${byId.get(String(a.id))?.title ?? "Task"} is over ${columnName(over.id)}.` : undefined),
    onDragEnd: ({ active: a, over }) => (over ? `${byId.get(String(a.id))?.title ?? "Task"} dropped in ${columnName(over.id)}.` : `${byId.get(String(a.id))?.title ?? "Task"} was dropped outside a column.`),
    onDragCancel: ({ active: a }) => `Moving ${byId.get(String(a.id))?.title ?? "task"} cancelled.`,
  };

  const onDragStart = (e: DragStartEvent) => setActiveId(String(e.active.id));
  const onDragEnd = (e: DragEndEvent) => {
    setActiveId(null);
    const id = String(e.active.id);
    const to = e.over?.id;
    const from = byId.get(id)?.status;
    if (!canMove || !from || !isTaskStatus(to) || to === from) return;
    move.mutate({ id, status: to });
  };

  return (
    <div className="space-y-4">
      <TaskToolbar projectId={projectId} view="board" />
      {isLoading ? (
        <div className="flex gap-3 overflow-hidden">{TASK_STATUSES.map((s) => <Skeleton key={s} className="h-72 w-72 shrink-0 lg:w-auto lg:flex-1" />)}</div>
      ) : isError ? (
        <ErrorState error={error} onRetry={() => refetch()} title="Couldn't load tasks" />
      ) : !data?.items.length ? (
        filtered ? (
          <EmptyState icon={SearchX} title="No tasks match" description="Adjust the filters or search to see more work."
            action={<Button variant="secondary" onClick={() => set(Object.fromEntries(BOARD_FILTERS.map((k) => [k, ""])))}>Clear filters</Button>} />
        ) : (
          <EmptyState icon={KanbanSquare} title="No tasks yet" description="Add the first task and it will land in the board. Drag cards between columns as work moves along." action={<Can permission="task:create"><CreateTaskDialog projectId={projectId} /></Can>} />
        )
      ) : (
        <>
          <DndContext sensors={sensors} collisionDetection={collide} accessibility={{ announcements }} onDragStart={onDragStart} onDragEnd={onDragEnd} onDragCancel={() => setActiveId(null)}>
            <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0" data-testid="task-board">
              {TASK_STATUSES.map((s) => <Column key={s} status={s} tasks={groups[s]} canMove={canMove} nameOf={nameOf} onOpen={(id) => set({ task: id })} dragging={activeId !== null} />)}
            </div>
            <DragOverlay dropAnimation={reduced ? null : undefined}>
              {active ? <TaskCardBody task={active} assigneeName={active.assigneeMembershipId ? (active.assignee?.name ?? nameOf(active.assigneeMembershipId)) : undefined} className="rotate-2 shadow-(--shadow-pop)" /> : null}
            </DragOverlay>
          </DndContext>
          {data.meta.total > data.items.length ? <p className="text-xs text-muted-foreground">Showing the first {data.items.length} of {data.meta.total} tasks. Narrow the board with the filters, or use the list view.</p> : null}
          {canMove ? <p className="text-xs text-muted-foreground">Drag a card by its handle (or press Space on the handle, then the arrow keys) to change its status. You can also change it from the task panel.</p> : null}
        </>
      )}
      <TaskSheet projectId={projectId} taskId={taskId} onClose={() => set({ task: "" })} />
    </div>
  );
}
