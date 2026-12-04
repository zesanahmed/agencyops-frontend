"use client";

import { GripVertical, ListChecks, MessageSquare } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { PriorityBadge } from "@/components/shared/status-badge";
import { taskSchedule } from "@/features/projects/project-metrics";
import { ScheduleBadge } from "@/features/projects/project-schedule-badge";
import { formatCalendarDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Task } from "@/types/domain";

/** What a card shows. Presentational only, so the drag overlay can render the same thing. */
export function TaskCardBody({ task: t, assigneeName, onOpen, handle, className, eyebrow, hideAssignee }: {
  task: Task; assigneeName?: string; onOpen?: () => void; handle?: React.ReactNode; className?: string;
  /** Small line above the title (e.g. the project name on a cross-project board). */
  eyebrow?: string;
  /** Leave out the assignee slot (a personal board where every card is yours). */
  hideAssignee?: boolean;
}) {
  const schedule = taskSchedule(t);
  const showSchedule = schedule.state === "overdue" || schedule.state === "due-soon";
  const subtasks = t.subtaskCount ?? 0;
  return (
    <div className={cn("rounded-md border border-border bg-surface p-3 shadow-(--shadow-card)", className)}>
      {eyebrow ? <p className="mb-1 truncate text-xs text-muted-foreground">{eyebrow}</p> : null}
      <div className="flex items-start gap-1.5">
        {onOpen ? (
          <button type="button" onClick={onOpen} className="min-w-0 flex-1 rounded-sm text-left text-sm font-medium leading-snug hover:text-primary">
            <span className="line-clamp-3">{t.title}</span>
          </button>
        ) : <span className="min-w-0 flex-1 text-sm font-medium leading-snug"><span className="line-clamp-3">{t.title}</span></span>}
        {handle}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <PriorityBadge priority={t.priority} />
        {showSchedule ? <ScheduleBadge schedule={schedule} /> : null}
      </div>
      <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
        {subtasks > 0 ? <span className="inline-flex items-center gap-1" aria-label={`${t.doneSubtaskCount ?? 0} of ${subtasks} subtasks done`}><ListChecks className="size-3.5" aria-hidden />{t.doneSubtaskCount ?? 0}/{subtasks}</span> : null}
        {(t.commentCount ?? 0) > 0 ? <span className="inline-flex items-center gap-1" aria-label={`${t.commentCount} comments`}><MessageSquare className="size-3.5" aria-hidden />{t.commentCount}</span> : null}
        {t.dueDate && !showSchedule ? <span>Due {formatCalendarDate(t.dueDate)}</span> : null}
        {hideAssignee ? null : <span className="ml-auto">
          {assigneeName ? <Avatar name={assigneeName} size="sm" /> : <span aria-label="Unassigned" className="inline-flex size-6 items-center justify-center rounded-full border border-dashed border-border-strong">?</span>}
        </span>}
      </div>
    </div>
  );
}

export const gripIcon = <GripVertical className="size-4" aria-hidden />;
