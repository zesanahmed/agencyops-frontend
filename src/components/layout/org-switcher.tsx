"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, ChevronsUpDown, Plus } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { useBilling } from "@/features/billing/hooks";
import { useOrganization, useOrganizations, useOrgMembership } from "@/features/organizations/hooks";
import { canWith, ROLE_LABEL } from "@/lib/rbac";
import { cn } from "@/lib/utils";

/** Org card at the top of the sidebar: initials, name and plan (role when the caller can't see billing). */
export function OrgSwitcher({ organizationId, collapsed = false }: { organizationId: string; collapsed?: boolean }) {
  const router = useRouter();
  const orgs = useOrganizations();
  const current = useOrganization(organizationId);
  const { role, permissions } = useOrgMembership(organizationId);
  const canSeePlan = canWith(role, permissions, "billing:read");
  const billing = useBilling(organizationId, { enabled: current.isSuccess && canSeePlan });
  const name = current.data?.name ?? orgs.data?.items.find((o) => o.id === organizationId)?.name;

  if (!name) return <Skeleton className={cn("h-12 w-full", collapsed && "size-10")} />;
  const subtitle = billing.data?.plan.name ? `${billing.data.plan.name} plan` : role ? ROLE_LABEL[role] : "";
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn("flex w-full items-center gap-2.5 rounded-lg border border-sidebar-border bg-surface p-2 text-left text-sm transition-colors hover:bg-surface-muted", collapsed && "justify-center border-transparent bg-transparent p-1")}
        aria-label={`Organization: ${name}. Switch organization`}>
        <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-semibold text-primary-foreground">{name.slice(0, 2).toUpperCase()}</span>
        {collapsed ? null : (
          <>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold">{name}</span>
              {subtitle ? <span className="block truncate text-xs text-muted-foreground">{subtitle}</span> : null}
            </span>
            <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          </>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-64">
        <DropdownMenuLabel>Organizations</DropdownMenuLabel>
        {orgs.data?.items.map((o) => (
          <DropdownMenuItem key={o.id} onSelect={() => router.push(`/organizations/${o.id}`)}>
            <span className={cn("flex-1 truncate", o.id === organizationId && "font-medium")}>{o.name}</span>
            {o.id === organizationId ? <Check className="text-primary" aria-label="Current" /> : null}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild><Link href="/organizations"><Plus /> All organizations</Link></DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
