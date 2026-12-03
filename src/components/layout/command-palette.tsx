"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Building2, FolderKanban, Monitor, Moon, Search, Sun } from "lucide-react";
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator } from "@/components/ui/command";
import { useOrgMembership } from "@/features/organizations/hooks";
import { clientApi, projectApi } from "@/lib/api/services";
import { qk } from "@/lib/query-keys";
import { canWith } from "@/lib/rbac";
import { useTheme } from "@/lib/theme/use-theme";
import { useAuthStore } from "@/stores/auth-store";
import { buildNavGroups } from "./nav-model";

/** ⌘K / Ctrl+K toggles the palette from anywhere in the org shell. */
export function useCommandPaletteShortcut(toggle: () => void) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); toggle(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggle]);
}

/** The pill in the top bar that opens the palette. */
export function SearchTrigger({ onOpen }: { onOpen: () => void }) {
  return (
    <>
      <button type="button" onClick={onOpen} aria-keyshortcuts="Control+K Meta+K"
        className="hidden h-9 w-64 items-center gap-2 rounded-full border border-border bg-surface px-3 text-sm text-muted-foreground transition-colors hover:bg-surface-muted md:flex">
        <Search className="size-4 shrink-0" aria-hidden />
        <span className="flex-1 truncate text-left">Search projects, clients…</span>
        <kbd className="rounded border border-border bg-surface-muted px-1.5 font-mono text-[11px]" aria-hidden>⌘K</kbd>
      </button>
      <button type="button" onClick={onOpen} aria-label="Search" className="inline-flex size-9 items-center justify-center rounded-md text-muted-foreground hover:bg-surface-muted hover:text-foreground md:hidden">
        <Search className="size-4" aria-hidden />
      </button>
    </>
  );
}

/**
 * Jump to a page, project or client, or switch theme. The lists are fetched only while the palette is open,
 * and only what the caller may read (UX only: the API enforces). There is no org-wide task search endpoint, so tasks are not listed.
 */
export function CommandPalette({ organizationId, open, onOpenChange }: { organizationId: string; open: boolean; onOpenChange: (open: boolean) => void }) {
  const router = useRouter();
  const { setTheme } = useTheme();
  const authed = useAuthStore((s) => s.status === "authenticated");
  const { role, permissions } = useOrgMembership(organizationId);
  const canProjects = canWith(role, permissions, "project:read");
  const canClients = canWith(role, permissions, "client:read");

  const projects = useQuery({
    queryKey: qk.projects(organizationId, { limit: 100, scope: "work" }),
    queryFn: () => projectApi.list(organizationId, { limit: 100, sortBy: "createdAt", sortOrder: "desc" }),
    enabled: authed && open && canProjects,
  });
  const clients = useQuery({
    queryKey: qk.clients(organizationId, { limit: 100, scope: "palette" }),
    queryFn: () => clientApi.list(organizationId, { limit: 100 }),
    enabled: authed && open && canClients,
  });

  const go = (href: string) => { onOpenChange(false); router.push(href); };
  const pages = buildNavGroups(organizationId, { role, permissions }).flatMap((g) => g.items.map((i) => ({ ...i, group: g.label })));

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange} title="Search">
      <CommandInput placeholder="Search pages, projects, clients…" />
      <CommandList>
        <CommandEmpty>No results.</CommandEmpty>
        <CommandGroup heading="Pages">
          {pages.map((p) => (
            <CommandItem key={p.href} value={`page ${p.label} ${p.group}`} onSelect={() => go(p.href)}><p.icon aria-hidden />{p.label}</CommandItem>
          ))}
        </CommandGroup>
        {projects.data?.items.length ? (
          <>
            <CommandSeparator />
            <CommandGroup heading="Projects">
              {projects.data.items.map((p) => (
                <CommandItem key={p.id} value={`project ${p.name} ${p.id}`} onSelect={() => go(`/organizations/${organizationId}/projects/${p.id}`)}><FolderKanban aria-hidden />{p.name}</CommandItem>
              ))}
            </CommandGroup>
          </>
        ) : null}
        {clients.data?.items.length ? (
          <>
            <CommandSeparator />
            <CommandGroup heading="Clients">
              {clients.data.items.map((c) => (
                <CommandItem key={c.id} value={`client ${c.name} ${c.id}`} onSelect={() => go(`/organizations/${organizationId}/clients/${c.id}`)}><Building2 aria-hidden />{c.name}</CommandItem>
              ))}
            </CommandGroup>
          </>
        ) : null}
        <CommandSeparator />
        <CommandGroup heading="Theme">
          <CommandItem value="theme light" onSelect={() => { setTheme("light"); onOpenChange(false); }}><Sun aria-hidden />Light theme</CommandItem>
          <CommandItem value="theme dark" onSelect={() => { setTheme("dark"); onOpenChange(false); }}><Moon aria-hidden />Dark theme</CommandItem>
          <CommandItem value="theme system" onSelect={() => { setTheme("system"); onOpenChange(false); }}><Monitor aria-hidden />System theme</CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
