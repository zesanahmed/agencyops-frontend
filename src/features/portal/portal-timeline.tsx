"use client";

import { CalendarCheck, Flag, Megaphone } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { DashCard } from "@/features/dashboard/dash-card";
import { dueSchedule } from "@/features/projects/project-metrics";
import { formatCalendarDate, formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { PortalProject, ProjectUpdate } from "@/types/domain";
import { usePortalUpdates } from "./hooks";

export interface TimelineEntry { key: string; icon: LucideIcon; title: string; when: string; at: number; done: boolean; note?: string }

const ts = (iso: string | null) => (iso ? new Date(iso).getTime() : NaN);

/**
 * Start, the agency's latest progress updates and the due date, in date order. These are the only dated events the
 * portal API exposes (there is no milestone entity), so nothing is invented: every entry is a real date or update.
 */
export function buildTimeline(p: Pick<PortalProject, "status" | "startDate" | "dueDate">, updates: Pick<ProjectUpdate, "id" | "title" | "createdAt">[], now: number): TimelineEntry[] {
  const out: TimelineEntry[] = [];
  const start = ts(p.startDate);
  if (!Number.isNaN(start)) out.push({ key: "start", icon: Flag, title: "Project start", when: formatCalendarDate(p.startDate as string), at: start, done: start <= now });
  for (const u of updates) out.push({ key: u.id, icon: Megaphone, title: u.title, when: formatDateTime(u.createdAt), at: ts(u.createdAt), done: true, note: "Update from your agency" });
  const due = ts(p.dueDate);
  if (!Number.isNaN(due)) {
    const finished = p.status === "COMPLETED";
    const late = dueSchedule(p.dueDate, finished, now).state === "overdue";
    out.push({ key: "due", icon: CalendarCheck, title: finished ? "Delivered" : "Due date", when: formatCalendarDate(p.dueDate as string), at: due, done: finished, note: late ? "Past the due date" : undefined });
  }
  return out.sort((a, b) => (a.key === "due" ? 1 : b.key === "due" ? -1 : a.at - b.at));
}

export function PortalTimeline({ project, now }: { project: PortalProject; now: number }) {
  const q = usePortalUpdates(project.id, { page: 1, limit: 3 });
  const entries = buildTimeline(project, q.data?.items ?? [], now);
  return (
    <DashCard id="timeline-h" title="Timeline" subtitle="Start date, latest updates and due date">
      {entries.length === 0 ? <p className="text-sm text-muted-foreground">No dates or updates have been shared yet.</p> : (
        <ol className="reveal-stagger relative space-y-5">
          {entries.map((e) => {
            const Icon = e.icon;
            return (
              <li key={e.key} className="relative flex gap-3 not-last:before:absolute not-last:before:-bottom-5 not-last:before:left-4 not-last:before:top-8 not-last:before:w-px not-last:before:bg-border">
                <span className={cn("relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full border", e.done ? "border-primary bg-primary text-primary-foreground" : "border-border-strong bg-surface text-muted-foreground")}><Icon className="size-4" aria-hidden /></span>
                <div className="min-w-0 pt-0.5">
                  <p className="break-words text-sm font-medium">{e.title}<span className="sr-only">{e.done ? " (done)" : " (upcoming)"}</span></p>
                  <p className="text-xs text-muted-foreground">{e.when}{e.note ? ` · ${e.note}` : ""}</p>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </DashCard>
  );
}
