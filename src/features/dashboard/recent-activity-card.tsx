import Link from "next/link";
import { activityHref, activityIcon, actionLabel } from "@/features/activity/activity-meta";
import { timeAgo } from "@/lib/format";
import type { Activity } from "@/types/domain";
import { DashCard } from "./dash-card";
import { splitActor } from "./dashboard-metrics";

export function RecentActivityCard({ organizationId, items, projectNames, now }: { organizationId: string; items: Activity[]; projectNames: Map<string, string>; now: number }) {
  return (
    <DashCard id="recent-h" title="Recent activity" action={<Link href={`/organizations/${organizationId}/activity`} className="text-xs text-primary hover:underline">View all</Link>}>
      {items.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">Nothing has happened yet.</p>
      ) : (
        <ul className="space-y-4">
          {items.map((a) => {
            const Icon = activityIcon(a.action);
            const { actor, rest } = splitActor(a.summary, a.actor?.name);
            const project = a.projectId ? projectNames.get(a.projectId) : undefined;
            const href = activityHref(organizationId, a);
            const body = (
              <>
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-surface-muted text-muted-foreground" title={actionLabel(a.action)}><Icon className="size-4" aria-hidden /></span>
                <span className="min-w-0">
                  <span className="block text-sm">{actor ? <strong className="font-semibold">{actor}</strong> : null}{rest}</span>
                  <span className="block truncate text-xs text-muted-foreground">{project ? `${project} · ` : ""}{timeAgo(a.createdAt, now)}</span>
                </span>
              </>
            );
            return <li key={a.id}>{href ? <Link href={href} className="flex items-start gap-3 rounded-md hover:bg-surface-muted/60">{body}</Link> : <div className="flex items-start gap-3">{body}</div>}</li>;
          })}
        </ul>
      )}
    </DashCard>
  );
}
