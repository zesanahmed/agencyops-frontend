"use client";

import { useMemo } from "react";
import { useOrgWork } from "@/features/dashboard/use-org-work";
import { taskSchedule } from "@/features/projects/project-metrics";
import type { Task } from "@/types/domain";

/** Open tasks past their due day. Same rule as the project metrics (due today is never overdue). */
export function countOverdue(tasks: Pick<Task, "status" | "dueDate">[], now: number = Date.now()): number {
  return tasks.filter((t) => taskSchedule(t, now).state === "overdue").length;
}

/**
 * The caller's own overdue tasks, for the sidebar badge on "My work". There is no org-wide
 * task endpoint, so this reuses the My work fan-out (same query keys, so the page shares the cache).
 */
export function useMyOverdueCount(organizationId: string, membershipId: string | undefined): number {
  const work = useOrgWork(organizationId, { assigneeMembershipId: membershipId, enabled: Boolean(membershipId) });
  return useMemo(() => countOverdue(work.tasks), [work.tasks]);
}
