import {
  Activity,
  AtSign,
  Bell,
  CalendarRange,
  CircleCheck,
  CircleDot,
  Circle,
  Flame,
  ListChecks,
  ShieldCheck,
} from "lucide-react";
import { Stagger, StaggerItem } from "@/components/motion";
import { cn } from "@/lib/utils";
import { GlowBlob, GlowCard } from "../glow-card";
import { Section, SectionHeader } from "../primitives";

function Card({
  icon: Icon,
  title,
  body,
  className,
  featured,
  children,
}: {
  icon: React.ElementType;
  title: string;
  body: string;
  className?: string;
  featured?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <StaggerItem className={cn("h-full", className)}>
      <GlowCard featured={featured} className="h-full">
        <span className="grid size-11 place-items-center rounded-xl bg-primary-soft text-sidebar-active-foreground ring-1 ring-primary/20">
          <Icon className="size-5" aria-hidden />
        </span>
        <h3 className="mt-4 font-semibold">{title}</h3>
        <p className="mt-1.5 text-sm text-muted-foreground">{body}</p>
        {children ? (
          <div aria-hidden className="mt-5">
            {children}
          </div>
        ) : null}
      </GlowCard>
    </StaggerItem>
  );
}

const ROLES = [
  { role: "Owner", can: "Settings, billing, members" },
  { role: "Manager", can: "Teams, projects, clients, invoices" },
  { role: "Team member", can: "Tasks, comments, activity" },
];
const SPRINTS = [
  {
    name: "Sprint 3",
    state: "Completed",
    icon: CircleCheck,
    tone: "bg-surface-muted text-muted-foreground",
  },
  {
    name: "Sprint 4",
    state: "Active",
    icon: CircleDot,
    tone: "bg-primary-soft text-sidebar-active-foreground",
  },
  {
    name: "Sprint 5",
    state: "Planned",
    icon: Circle,
    tone: "bg-surface-muted text-muted-foreground",
  },
];

export function Bento() {
  return (
    <Section id="features" labelledBy="features-h" className="relative">
      <GlowBlob className="left-1/2 top-24 h-80 w-[40rem] -translate-x-1/2" />
      <SectionHeader
        id="features-h"
        center
        title="One place for the whole delivery chain."
        lead="Roles, projects, sprints, tasks, conversation and activity, tied together instead of scattered."
      />
      <Stagger className="mt-12 grid gap-4 lg:grid-cols-6">
        <Card
          featured
          className="lg:col-span-3"
          icon={ShieldCheck}
          title="Roles per organization"
          body="Owner, manager and team member are set per organization, so the same person can lead one agency workspace and contribute in another."
        >
          <ul className="space-y-2">
            {ROLES.map((r) => (
              <li
                key={r.role}
                className="flex items-center justify-between gap-3 rounded-lg border border-border bg-surface-muted px-3 py-2 text-xs"
              >
                <span className="font-semibold">{r.role}</span>
                <span className="text-muted-foreground">{r.can}</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card
          className="lg:col-span-3"
          icon={CalendarRange}
          title="Projects and sprints"
          body="Every project has a status, its people and its own sprints. Plan a sprint with a goal and dates, start it, complete it."
        >
          <ul className="space-y-2">
            {SPRINTS.map((s) => (
              <li
                key={s.name}
                className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-xs"
              >
                <span className="font-medium">{s.name}</span>
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold",
                    s.tone,
                  )}
                >
                  <s.icon className="size-3" />
                  {s.state}
                </span>
              </li>
            ))}
          </ul>
        </Card>
        <Card
          className="lg:col-span-2"
          icon={ListChecks}
          title="Tasks with depth"
          body="Priority, status, an assignee, collaborators and one level of subtasks."
        >
          <div className="space-y-2 rounded-lg border border-border bg-surface-muted p-3 text-xs">
            <p className="font-medium">Fix invoice PDF layout</p>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-warning-soft px-2 py-0.5 font-semibold text-warning">
                <Flame className="size-3" />
                High
              </span>
              <span className="grid size-5 place-items-center rounded-full border border-border bg-surface text-[9px] font-bold">
                MA
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="flex flex-1 gap-0.5">
                {[0, 1, 2, 3, 4].map((k) => (
                  <span
                    key={k}
                    className={cn(
                      "h-1.5 flex-1 rounded-full",
                      k < 2 ? "bg-primary" : "bg-border-strong",
                    )}
                  />
                ))}
              </span>
              <span className="text-muted-foreground tabular-nums">2 of 5</span>
            </div>
          </div>
        </Card>
        <Card
          className="lg:col-span-2"
          icon={AtSign}
          title="Conversation on the work"
          body="Comment on a task and mention the people who need to see it. They are notified, tied to that task."
        >
          <div className="rounded-lg border border-border bg-surface-muted p-3 text-xs">
            <p>
              <span className="rounded bg-primary-soft px-1 font-semibold text-sidebar-active-foreground">
                @Maya
              </span>{" "}
              can you check the client&apos;s feedback on the homepage?
            </p>
          </div>
        </Card>
        <Card
          className="lg:col-span-2"
          icon={Bell}
          title="An inbox that keeps up"
          body="Unread state is obvious, everything can be marked read at once, and you choose which events reach your email."
        >
          <ul className="space-y-2 text-xs">
            {["Maya mentioned you in Homepage v2", "Sprint 4 started"].map(
              (t, i) => (
                <li
                  key={t}
                  className="flex items-center gap-2 rounded-lg border border-border bg-surface-muted px-3 py-2"
                >
                  <span
                    className={cn(
                      "size-2 rounded-full",
                      i === 0 ? "bg-primary" : "bg-border-strong",
                    )}
                  />
                  {t}
                  {i === 0 ? (
                    <span className="ml-auto font-semibold text-sidebar-active-foreground">
                      Unread
                    </span>
                  ) : null}
                </li>
              ),
            )}
          </ul>
        </Card>
        <Card
          className="lg:col-span-6"
          icon={Activity}
          title="Activity you can follow"
          body="A feed of what changed across projects, sprints and tasks, filtered to the projects each person belongs to."
        >
          <ol className="grid gap-2 text-xs sm:grid-cols-3">
            {[
              ["Maya completed", "Landing QA", "12 min ago"],
              ["Sprint 4 started", "Mobile App MVP", "3 h ago"],
              ["File uploaded", "Brand guide.pdf", "Yesterday"],
            ].map(([a, b, c]) => (
              <li
                key={a}
                className="rounded-lg border border-border bg-surface-muted p-3"
              >
                <p className="font-semibold">{a}</p>
                <p className="text-muted-foreground">
                  {b} · {c}
                </p>
              </li>
            ))}
          </ol>
        </Card>
      </Stagger>
    </Section>
  );
}
