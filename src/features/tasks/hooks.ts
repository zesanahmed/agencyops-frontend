"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { toErrorMessage } from "@/lib/api/errors";
import type { TaskStatus } from "@/types/domain";
import { movePage } from "./kanban-model";
import { commentApi, taskApi, type TaskInput } from "@/lib/api/services";
import { useAction } from "@/lib/use-action";

const tasksKey = (o: string, p: string) => ["organizations", o, "projects", p, "tasks"];

export const useSubtasks = (o: string, p: string, t: string) =>
  useQuery({ queryKey: [...tasksKey(o, p), t, "subtasks"], queryFn: () => taskApi.subtasks(o, p, t) });

export const useCollaborators = (o: string, p: string, t: string) =>
  useQuery({ queryKey: [...tasksKey(o, p), t, "collaborators"], queryFn: () => taskApi.collaborators(o, p, t) });

export const useComments = (o: string, p: string, t: string, page = 1) =>
  useQuery({ queryKey: [...tasksKey(o, p), t, "comments", page], queryFn: () => commentApi.list(o, p, t, { page, limit: 20 }), placeholderData: (prev) => prev });

export const useCreateTask = (o: string, p: string) =>
  useAction({ fn: (b: TaskInput) => taskApi.create(o, p, b), invalidate: [tasksKey(o, p)], success: "Task created" });

export const useUpdateTask = (o: string, p: string, t: string) =>
  useAction({ fn: (b: Partial<TaskInput>) => taskApi.update(o, p, t, b), invalidate: [tasksKey(o, p)] });

export const useDeleteTask = (o: string, p: string) =>
  useAction({ fn: (t: string) => taskApi.remove(o, p, t), invalidate: [tasksKey(o, p)], deferRefetch: true, success: "Task deleted" });

export const useCreateSubtask = (o: string, p: string, t: string) =>
  useAction({ fn: (title: string) => taskApi.createSubtask(o, p, t, title), invalidate: [[...tasksKey(o, p), t, "subtasks"]], success: "Subtask added" });

export const useUpdateSubtask = (o: string, p: string, parent: string) =>
  useAction({ fn: (v: { id: string; status: string }) => taskApi.update(o, p, v.id, { status: v.status }), invalidate: [[...tasksKey(o, p), parent, "subtasks"]] });

export const useDeleteSubtask = (o: string, p: string, parent: string) =>
  useAction({ fn: (id: string) => taskApi.remove(o, p, id), invalidate: [[...tasksKey(o, p), parent, "subtasks"]], success: "Subtask deleted" });

export const useAddCollaborator = (o: string, p: string, t: string) =>
  useAction({ fn: (m: string) => taskApi.addCollaborator(o, p, t, m), invalidate: [[...tasksKey(o, p), t, "collaborators"]], success: "Collaborator added" });

export const useRemoveCollaborator = (o: string, p: string, t: string) =>
  useAction({ fn: (id: string) => taskApi.removeCollaborator(o, p, t, id), invalidate: [[...tasksKey(o, p), t, "collaborators"]], success: "Collaborator removed" });

export const useCreateComment = (o: string, p: string, t: string) =>
  useAction({ fn: (b: { content: string; mentionedMembershipIds?: string[] }) => commentApi.create(o, p, t, b), invalidate: [[...tasksKey(o, p), t, "comments"]] });

export const useUpdateComment = (o: string, p: string, t: string) =>
  useAction({ fn: (v: { id: string; content: string }) => commentApi.update(o, p, t, v.id, v.content), invalidate: [[...tasksKey(o, p), t, "comments"]], success: "Comment updated" });

export const useDeleteComment = (o: string, p: string, t: string) =>
  useAction({ fn: (id: string) => commentApi.remove(o, p, t, id), invalidate: [[...tasksKey(o, p), t, "comments"]], success: "Comment deleted" });

/**
 * Moves a task to another status column. The cached task pages are updated first so the card lands instantly; if the
 * server refuses (permission, validation, network) the pages are restored and the reason is shown. Always refetched at the end.
 */
export function useMoveTask(o: string, p: string) {
  const qc = useQueryClient();
  const key = tasksKey(o, p);
  return useMutation({
    mutationFn: (v: { id: string; status: TaskStatus }) => taskApi.update(o, p, v.id, { status: v.status }),
    onMutate: async (v) => {
      await qc.cancelQueries({ queryKey: key });
      const snapshot = qc.getQueriesData({ queryKey: key });
      qc.setQueriesData({ queryKey: key }, (old) => movePage(old, v.id, v.status));
      return { snapshot };
    },
    onError: (e, _v, ctx) => {
      ctx?.snapshot.forEach(([k, data]) => qc.setQueryData(k, data));
      toast.error(toErrorMessage(e));
    },
    onSettled: () => qc.invalidateQueries({ queryKey: key }),
  });
}
