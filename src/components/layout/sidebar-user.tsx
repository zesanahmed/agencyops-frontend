"use client";

import { ChevronsUpDown } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useAuth } from "@/features/auth/auth-provider";
import { useOrgMembership } from "@/features/organizations/hooks";
import { ROLE_LABEL } from "@/lib/rbac";
import { cn } from "@/lib/utils";
import { AccountMenuContent } from "./user-menu";

/** Signed-in user card at the bottom of the sidebar: name + role in this organization, opens the account menu. */
export function SidebarUser({ organizationId, collapsed }: { organizationId: string; collapsed: boolean }) {
  const { user } = useAuth();
  const { role } = useOrgMembership(organizationId);
  const name = user?.name || user?.email || "Account";
  return (
    <DropdownMenu>
      <DropdownMenuTrigger aria-label={`Account menu for ${name}`}
        className={cn("flex w-full items-center gap-2.5 rounded-lg border border-sidebar-border bg-surface p-2 text-left text-sm transition-colors hover:bg-surface-muted", collapsed && "justify-center border-transparent bg-transparent p-1")}>
        <Avatar name={name} />
        {collapsed ? null : (
          <>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium">{name}</span>
              <span className="block truncate text-xs text-muted-foreground">{role ? ROLE_LABEL[role] : "\u00a0"}</span>
            </span>
            <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          </>
        )}
      </DropdownMenuTrigger>
      <AccountMenuContent align="start" side={collapsed ? "right" : "top"} />
    </DropdownMenu>
  );
}
