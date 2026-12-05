"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeftRight, House, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { notificationApi } from "@/lib/api/services";
import { qk, useOrganization, useOrgMembership } from "@/features/organizations/hooks";
import { Logo, LogoMark } from "@/components/shared/logo";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { buildNavGroups, type NavItem } from "./nav-model";
import { OrgSwitcher } from "./org-switcher";
import { SidebarUser } from "./sidebar-user";
import { useMyOverdueCount } from "./use-overdue-count";

interface SidebarNavProps {
  organizationId: string;
  onNavigate?: () => void;
  /** Desktop only: icons-only rail. The mobile sheet is always expanded. */
  collapsed?: boolean;
  onToggleCollapsed?: () => void;
  /** Desktop only: logo row (links to the landing page). The mobile sheet and top bar draw their own logo. */
  showBrand?: boolean;
}

const FOOT_LINK = "flex w-full items-center gap-2.5 rounded-md px-2 py-2 text-sm text-sidebar-muted transition-colors hover:bg-surface-muted hover:text-sidebar-foreground";

/** Ways out of the workspace: the landing page and the list of organizations. */
function ExitLinks({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void }) {
  const items = [
    { href: "/organizations", label: "All organizations", icon: ArrowLeftRight },
    { href: "/", label: "Home page", icon: House },
  ];
  return (
    <ul className="space-y-0.5" aria-label="Leave this organization">
      {items.map(({ href, label, icon: Icon }) => {
        const link = (
          <Link href={href} onClick={onNavigate} className={cn(FOOT_LINK, collapsed && "justify-center")}>
            <Icon className="size-4 shrink-0" aria-hidden />
            {collapsed ? <span className="sr-only">{label}</span> : <span className="truncate">{label}</span>}
          </Link>
        );
        return <li key={href}>{collapsed ? <Tooltip><TooltipTrigger asChild>{link}</TooltipTrigger><TooltipContent side="right">{label}</TooltipContent></Tooltip> : link}</li>;
      })}
    </ul>
  );
}

function Badge({ item, collapsed }: { item: NavItem; collapsed: boolean }) {
  if (!item.badge) return null;
  const { count, tone } = item.badge;
  const text = count > 99 ? "99+" : String(count);
  return (
    <>
      <span aria-hidden className={cn("rounded-full px-1.5 text-[10px] font-semibold leading-4",
        tone === "overdue" ? "bg-danger-soft text-danger" : "bg-primary text-primary-foreground",
        collapsed && "absolute right-0.5 top-0.5 px-1")}>{text}</span>
      <span className="sr-only">, {text} {tone === "overdue" ? "overdue" : "unread"}</span>
    </>
  );
}

export function SidebarNav({ organizationId, onNavigate, collapsed = false, onToggleCollapsed, showBrand = false }: SidebarNavProps) {
  const pathname = usePathname();
  const org = useOrganization(organizationId);
  const { role, permissions, membershipId } = useOrgMembership(organizationId);
  const unread = useQuery({
    queryKey: qk.notifications(organizationId, { unreadOnly: true, limit: 1 }),
    queryFn: () => notificationApi.list(organizationId, { unreadOnly: true, limit: 1 }),
    enabled: org.isSuccess,
    refetchInterval: 60_000,
  });
  const overdue = useMyOverdueCount(organizationId, org.isSuccess ? membershipId : undefined);
  const groups = buildNavGroups(organizationId, { role, permissions }, { unread: unread.data?.meta.total ?? 0, overdue });

  return (
    <div className="flex h-full flex-col gap-4 bg-sidebar p-3 text-sidebar-foreground">
      {showBrand ? (
        // Same height as the top bar so the two borders line up.
        <div className={cn("-mx-3 -mt-3 flex h-14 shrink-0 items-center border-b border-sidebar-border px-5", collapsed && "justify-center px-0")}>
          {collapsed ? <Link href="/" aria-label="AgencyOps home" className="rounded-md"><LogoMark /></Link> : <Logo />}
        </div>
      ) : null}
      <OrgSwitcher organizationId={organizationId} collapsed={collapsed} />
      <nav aria-label="Primary" className="-mx-3 flex-1 space-y-4 overflow-y-auto px-3">
        {groups.map((g, gi) => (
          <div key={g.label}>
            {collapsed
              ? (gi > 0 ? <div className="mx-2 mb-2 h-px bg-sidebar-border" aria-hidden /> : null)
              : <p className="px-2 pb-1 text-[11px] font-medium uppercase tracking-wider text-sidebar-muted">{g.label}</p>}
            <ul className="space-y-0.5">
              {g.items.map((item) => {
                const active = item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
                const link = (
                  <Link href={item.href} onClick={onNavigate} aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative flex items-center gap-2.5 rounded-md px-2 py-2 text-sm transition-colors",
                      collapsed && "justify-center",
                      active
                        ? "bg-sidebar-active font-medium text-sidebar-active-foreground before:absolute before:inset-y-1.5 before:-left-3 before:w-[3px] before:rounded-r-full before:bg-sidebar-active-foreground"
                        : "text-sidebar-muted hover:bg-surface-muted hover:text-sidebar-foreground",
                    )}>
                    <item.icon className="size-4 shrink-0" aria-hidden />
                    {collapsed ? <span className="sr-only">{item.label}</span> : <span className="flex-1 truncate">{item.label}</span>}
                    <Badge item={item} collapsed={collapsed} />
                  </Link>
                );
                return (
                  <li key={item.href}>
                    {collapsed ? <Tooltip><TooltipTrigger asChild>{link}</TooltipTrigger><TooltipContent side="right">{item.label}</TooltipContent></Tooltip> : link}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className="space-y-2">
        <ExitLinks collapsed={collapsed} onNavigate={onNavigate} />
        {onToggleCollapsed ? (
          <button type="button" onClick={onToggleCollapsed} aria-pressed={collapsed} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={cn("flex w-full items-center gap-2.5 rounded-md px-2 py-2 text-sm text-sidebar-muted transition-colors hover:bg-surface-muted hover:text-sidebar-foreground", collapsed && "justify-center")}>
            {collapsed ? <PanelLeftOpen className="size-4" aria-hidden /> : <PanelLeftClose className="size-4" aria-hidden />}
            {collapsed ? null : <span>Collapse</span>}
          </button>
        ) : null}
        <SidebarUser organizationId={organizationId} collapsed={collapsed} />
      </div>
    </div>
  );
}
