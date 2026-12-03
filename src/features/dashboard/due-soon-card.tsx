import Link from "next/link";
import { PriorityBadge } from "@/components/shared/status-badge";
import { scheduleLabel, taskSchedule } from "@/features/projects/project-metrics";
import { DashCard } from "./dash-card";
import type { OrgWorkTask } from "./use-org-work";

export function DueSoonCard({ organizationId, tasks, now }: { organizationId: string; tasks: OrgWorkTask[]; now: number }) {
  return (
    <DashCard id="due-h" title="Due soon" subtitle="Open tasks due in the next 7 days">
      <ul className="divide-y divide-border">
        {tasks.map((t) => (
          <li key={t.id}>
            <Link href={`/organizations/${organizationId}/projects/${t.projectId}/tasks/${t.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3 hover:bg-surface-muted/60">
              <span className="min-w-0 flex-1 basis-48"><span className="block truncate text-sm font-medium">{t.title}</span><span className="block truncate text-xs text-muted-foreground">{t.projectName}</span></span>
              <span className="text-xs text-muted-foreground">{scheduleLabel(taskSchedule(t, now))}</span>
              <PriorityBadge priority={t.priority} />
            </Link>
          </li>
        ))}
      </ul>
    </DashCard>
  );
}
