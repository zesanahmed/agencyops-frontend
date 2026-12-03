import type { LucideIcon } from "lucide-react";
import { Activity, Bell, Building2, FileText, FolderKanban, Inbox, LayoutDashboard, ListChecks, Settings, UsersRound, UserSquare2 } from "lucide-react";
import { canWith, type Permission } from "@/lib/rbac";
import type { Role } from "@/types/domain";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
  /** Signal count shown as a badge. `tone` says what it means: unread = accent, overdue = danger. */
  badge?: { count: number; tone: "unread" | "overdue" };
  permission?: Permission;
}
export interface NavGroup { label: string; items: NavItem[] }

/**
 * The one navigation list, shared by the sidebar and the ⌘K palette.
 * Hiding by permission is UX only: the server enforces every request.
 * A group with nothing left disappears.
 */
export function buildNavGroups(
  organizationId: string,
  caller: { role: Role | undefined; permissions: string[] | undefined },
  counts: { unread?: number; overdue?: number } = {},
): NavGroup[] {
  const base = `/organizations/${organizationId}`;
  const groups: NavGroup[] = [
    { label: "Workspace", items: [
      { href: base, label: "Overview", icon: LayoutDashboard, exact: true },
      { href: `${base}/my-work`, label: "My work", icon: ListChecks, badge: counts.overdue ? { count: counts.overdue, tone: "overdue" } : undefined },
      { href: `${base}/projects`, label: "Projects", icon: FolderKanban },
      { href: `${base}/activity`, label: "Activity", icon: Activity },
    ]},
    { label: "People", items: [
      { href: `${base}/teams`, label: "Teams", icon: UserSquare2 },
      { href: `${base}/members`, label: "Members", icon: UsersRound },
    ]},
    { label: "Business", items: [
      { href: `${base}/clients`, label: "Clients", icon: Building2, permission: "client:read" },
      { href: `${base}/requests`, label: "Client requests", icon: Inbox, permission: "client-portal:read" },
      { href: `${base}/invoices`, label: "Invoices", icon: FileText, permission: "invoice:read" },
    ]},
    { label: "Account", items: [
      { href: `${base}/notifications`, label: "Notifications", icon: Bell, badge: counts.unread ? { count: counts.unread, tone: "unread" } : undefined },
      { href: `${base}/settings`, label: "Settings", icon: Settings },
    ]},
  ];
  return groups
    .map((g) => ({ ...g, items: g.items.filter((i) => !i.permission || canWith(caller.role, caller.permissions, i.permission)) }))
    .filter((g) => g.items.length > 0);
}
