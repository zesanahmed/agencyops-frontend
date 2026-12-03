"use client";

import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { Sheet, SheetContent, SheetHeader } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/shared/error-state";
import { PriorityBadge, TaskStatusBadge } from "@/components/shared/status-badge";
import { useOrg } from "@/features/organizations/org-context";
import { useTask } from "@/features/projects/hooks";
import { taskSchedule } from "@/features/projects/project-metrics";
import { ScheduleBadge } from "@/features/projects/project-schedule-badge";
import { TaskAttachments } from "./task-attachments";
import { TaskComments } from "./task-comments";
import { TaskProperties } from "./task-properties";
import { TaskSubtasks } from "./task-subtasks";

/** Slide-over task panel opened from the board (`?task=<id>`). The full page stays available for editing and deleting. */
export function TaskSheet({ projectId, taskId, onClose }: { projectId: string; taskId: string; onClose: () => void }) {
  return (
    <Sheet open={Boolean(taskId)} onOpenChange={(open) => { if (!open) onClose(); }}>
      <SheetContent className="max-w-xl sm:max-w-2xl">
        {taskId ? <SheetBody projectId={projectId} taskId={taskId} /> : null}
      </SheetContent>
    </Sheet>
  );
}

function SheetBody({ projectId, taskId }: { projectId: string; taskId: string }) {
  const { organizationId: o } = useOrg();
  const task = useTask(o, projectId, taskId);
  if (task.isLoading) return <div className="space-y-4" aria-busy><SheetHeader title="Loading task…" /><Skeleton className="h-8 w-64" /><Skeleton className="h-40" /><Skeleton className="h-32" /></div>;
  if (task.isError || !task.data) return <><SheetHeader title="Task" /><ErrorState error={task.error} onRetry={() => task.refetch()} title="Couldn't load this task" /></>;
  const t = task.data;
  return (
    <div className="space-y-7">
      <div>
        <SheetHeader title={t.title} />
        <div className="flex flex-wrap items-center gap-2">
          <TaskStatusBadge status={t.status} /><PriorityBadge priority={t.priority} /><ScheduleBadge schedule={taskSchedule(t)} />
          <Link href={`/organizations/${o}/projects/${projectId}/tasks/${t.id}`} className="ml-auto inline-flex items-center gap-1 text-sm text-primary hover:underline">Open full page <ExternalLink className="size-3.5" aria-hidden /></Link>
        </div>
        {t.description ? <p className="mt-4 whitespace-pre-wrap text-sm text-muted-foreground">{t.description}</p> : null}
      </div>
      <div className="space-y-5 rounded-lg border border-border bg-surface-muted/50 p-4" role="group" aria-label="Task details"><TaskProperties projectId={projectId} task={t} /></div>
      <TaskSubtasks projectId={projectId} taskId={taskId} />
      <TaskAttachments projectId={projectId} taskId={taskId} />
      <TaskComments projectId={projectId} taskId={taskId} />
    </div>
  );
}
