import Link from "next/link";
import { PartyPopper } from "lucide-react";
import { PriorityBadge } from "@/components/shared/status-badge";
import { ScheduleBadge } from "@/features/projects/project-schedule-badge";
import { taskSchedule } from "@/features/projects/project-metrics";
import { DashCard } from "./dash-card";
import type { OrgWorkTask } from "./use-org-work";

export const taskHref = (o: string, t: Pick<OrgWorkTask, "projectId" | "id">) => `/organizations/${o}/projects/${t.projectId}?tab=tasks&task=${t.id}`;

/** What to do today: overdue first, then what is due today. Each row opens the task panel in its project. */
export function FocusCard({ organizationId, tasks, now }: { organizationId: string; tasks: OrgWorkTask[]; now: number }) {
  return (
    <DashCard id="focus" title="Today's focus" subtitle="Overdue and due today">
      {tasks.length === 0 ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground"><PartyPopper className="size-4 shrink-0" aria-hidden />Nothing is overdue or due today.</p>
      ) : (
        <ul className="divide-y divide-border">
          {tasks.slice(0, 6).map((t) => (
            <li key={t.id}>
              <Link href={taskHref(organizationId, t)} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-3 hover:bg-surface-muted/60">
                <span className="min-w-0 flex-1 basis-48"><span className="block truncate text-sm font-medium">{t.title}</span><span className="block truncate text-xs text-muted-foreground">{t.projectName}</span></span>
                <ScheduleBadge schedule={taskSchedule(t, now)} />
                <PriorityBadge priority={t.priority} />
              </Link>
            </li>
          ))}
        </ul>
      )}
      {tasks.length > 6 ? <p className="mt-2 text-xs text-muted-foreground">Plus {tasks.length - 6} more on your board below.</p> : null}
    </DashCard>
  );
}
