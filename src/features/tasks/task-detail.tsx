"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { ErrorState } from "@/components/shared/error-state";
import { PageHeader } from "@/components/shared/page-header";
import { PriorityBadge, TaskStatusBadge } from "@/components/shared/status-badge";
import { useOrg } from "@/features/organizations/org-context";
import { useTask } from "@/features/projects/hooks";
import { taskSchedule } from "@/features/projects/project-metrics";
import { ScheduleBadge } from "@/features/projects/project-schedule-badge";
import { useDeleteTask } from "./hooks";
import { TaskAttachments } from "./task-attachments";
import { TaskComments } from "./task-comments";
import { TaskFormDialog } from "./task-form-dialog";
import { TaskProperties } from "./task-properties";
import { TaskSubtasks } from "./task-subtasks";

export function TaskDetail({ projectId, taskId }: { projectId: string; taskId: string }) {
  const { organizationId: o, can } = useOrg();
  const router = useRouter();
  const task = useTask(o, projectId, taskId);
  const del = useDeleteTask(o, projectId);
  const [confirming, setConfirming] = useState(false);
  const [editing, setEditing] = useState(false);
  const back = `/organizations/${o}/projects/${projectId}`;

  if (task.isLoading) return <div className="space-y-4"><Skeleton className="h-10 w-80" /><Skeleton className="h-40" /><Skeleton className="h-48" /></div>;
  if (task.isError || !task.data) return <ErrorState error={task.error} onRetry={() => task.refetch()} title="Couldn't load this task" />;
  const t = task.data;
  const editable = can("task:update");

  return (
    <>
      <Link href={back} className="mb-3 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> Back to project</Link>
      <PageHeader title={t.title}
        eyebrow={<span className="flex flex-wrap items-center gap-2"><TaskStatusBadge status={t.status} /><PriorityBadge priority={t.priority} /><ScheduleBadge schedule={taskSchedule(t)} /></span>}
        description={t.description || undefined}
        actions={<>
          {editable ? <Button variant="secondary" size="icon" aria-label="Edit task" onClick={() => setEditing(true)}><Pencil /></Button> : null}
          {can("task:delete") ? <Button variant="ghost" size="icon" aria-label="Delete task" onClick={() => setConfirming(true)}><Trash2 /></Button> : null}
        </>} />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="space-y-10">
          <TaskSubtasks projectId={projectId} taskId={taskId} />
          <TaskAttachments projectId={projectId} taskId={taskId} />
          <TaskComments projectId={projectId} taskId={taskId} />
        </div>
        <aside className="space-y-6 lg:border-l lg:border-border lg:pl-6" aria-label="Task details">
          <TaskProperties projectId={projectId} task={t} />
        </aside>
      </div>
      <TaskFormDialog mode="edit" projectId={projectId} task={t} open={editing} onOpenChange={setEditing} />
      <ConfirmDialog open={confirming} onOpenChange={setConfirming} title="Delete this task?" description="The task, its subtasks and comments will be removed." confirmLabel="Delete task" destructive
        onConfirm={async () => { await del.mutateAsync(taskId); router.replace(back); }} />
    </>
  );
}
