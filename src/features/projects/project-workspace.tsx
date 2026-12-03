"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ProjectClientTab } from "@/features/client-portal/project-client-tab";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { ErrorState } from "@/components/shared/error-state";
import { PageHeader } from "@/components/shared/page-header";
import { PROJECT_STATUSES, ProjectStatusBadge, statusLabel } from "@/components/shared/status-badge";
import { Can, useOrg } from "@/features/organizations/org-context";
import { SprintPanel } from "@/features/sprints/sprint-panel";
import { TaskList } from "@/features/tasks/task-list";
import { useUrlState } from "@/hooks/use-url-state";
import { formatCalendarDate, formatDate } from "@/lib/format";
import { useDeleteProject, useProject, useUpdateProject } from "./hooks";
import { ProjectFormDialog } from "./project-form-dialog";
import { ProjectOverview } from "./project-overview";
import { ProjectPeople } from "./project-people";
import { ProjectScheduleBadge } from "./project-schedule-badge";
import { ProjectTeamsPanel } from "./project-teams-panel";

const TABS = ["overview", "tasks", "sprints", "teams", "people", "client"] as const;
type Tab = (typeof TABS)[number];
const isTab = (v: string): v is Tab => (TABS as readonly string[]).includes(v);

export function ProjectWorkspace({ projectId }: { projectId: string }) {
  const { organizationId, can } = useOrg();
  const router = useRouter();
  const { data: project, isLoading, isError, error, refetch } = useProject(organizationId, projectId);
  const update = useUpdateProject(organizationId, projectId);
  const del = useDeleteProject(organizationId);
  const [confirming, setConfirming] = useState(false);
  const [editing, setEditing] = useState(false);
  const { get, set } = useUrlState();
  const tabParam = get("tab", "overview");
  const tab: Tab = isTab(tabParam) && (tabParam !== "client" || can("client-portal:read")) ? tabParam : "overview";
  // The active tab lives in the URL (?tab=) so a view can be shared. Switching tabs drops the other tab's list filters.
  const openTab = (next: string) => set({ tab: next === "overview" ? "" : next, status: "", priority: "", search: "", sprint: "", assignee: "", sort: "", page: "", section: "", type: "", view: "", task: "" });

  if (isLoading) return <div className="space-y-4"><Skeleton className="h-10 w-72" /><Skeleton className="h-10 w-full" /><Skeleton className="h-64" /></div>;
  if (isError || !project) return <ErrorState error={error} onRetry={() => refetch()} title="Couldn't load this project" />;

  const editable = can("project:update");
  return (
    <>
      <Link href={`/organizations/${organizationId}/projects`} className="mb-3 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> Projects</Link>
      <PageHeader
        title={project.name}
        description={project.description || undefined}
        eyebrow={<span className="flex flex-wrap items-center gap-2"><ProjectStatusBadge status={project.status} /><ProjectScheduleBadge project={project} /><span>{project.startDate || project.dueDate ? `${formatCalendarDate(project.startDate)} → ${formatCalendarDate(project.dueDate)}` : `Created ${formatDate(project.createdAt)}`}</span></span>}
        actions={editable ? (<>
          <Select aria-label="Project status" value={project.status} disabled={update.isPending} onChange={(e) => update.mutate({ status: e.target.value })} className="w-auto">
            {PROJECT_STATUSES.map((s) => <option key={s} value={s}>{statusLabel.project(s)}</option>)}
          </Select>
          <Button variant="secondary" size="icon" aria-label="Edit project" onClick={() => setEditing(true)}><Pencil /></Button>
          <Can permission="project:delete"><Button variant="ghost" size="icon" aria-label="Delete project" onClick={() => setConfirming(true)}><Trash2 /></Button></Can>
        </>) : undefined}
      />
      <Tabs value={tab} onValueChange={openTab}>
        <TabsList aria-label="Project sections">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="tasks">Tasks</TabsTrigger>
          <TabsTrigger value="sprints">Sprints</TabsTrigger>
          <TabsTrigger value="teams">Teams</TabsTrigger>
          <TabsTrigger value="people">People</TabsTrigger>
          {can("client-portal:read") ? <TabsTrigger value="client">Client</TabsTrigger> : null}
        </TabsList>
        <TabsContent value="overview"><ProjectOverview project={project} onOpenTab={openTab} /></TabsContent>
        <TabsContent value="tasks"><TaskList projectId={projectId} /></TabsContent>
        <TabsContent value="sprints"><SprintPanel projectId={projectId} /></TabsContent>
        <TabsContent value="teams"><ProjectTeamsPanel projectId={projectId} /></TabsContent>
        <TabsContent value="people"><ProjectPeople projectId={projectId} /></TabsContent>
        {can("client-portal:read") ? <TabsContent value="client"><ProjectClientTab projectId={projectId} /></TabsContent> : null}
      </Tabs>
      <ProjectFormDialog mode="edit" project={project} open={editing} onOpenChange={setEditing} />
      <ConfirmDialog open={confirming} onOpenChange={setConfirming} title="Delete this project?" description="Its sprints and tasks will no longer be accessible. This can't be undone from the UI." confirmLabel="Delete project" destructive
        onConfirm={async () => { await del.mutateAsync(projectId); router.replace(`/organizations/${organizationId}/projects`); }} />
    </>
  );
}
