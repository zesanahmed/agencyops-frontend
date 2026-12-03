"use client";

import { useCallback, useState } from "react";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader } from "@/components/ui/sheet";
import { Logo } from "@/components/shared/logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { VerifyEmailBanner } from "@/features/auth/verify-email-banner";
import { OrgProvider } from "@/features/organizations/org-context";
import { useSidebarStore } from "@/stores/sidebar-store";
import { cn } from "@/lib/utils";
import { Breadcrumbs } from "./breadcrumbs";
import { CommandPalette, SearchTrigger, useCommandPaletteShortcut } from "./command-palette";
import { NotificationBell } from "./notification-bell";
import { OrgGuard } from "./org-guard";
import { SidebarNav } from "./sidebar";

export function OrgShell({ organizationId, children }: { organizationId: string; children: React.ReactNode }) {
  const [navOpen, setNavOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const collapsed = useSidebarStore((s) => s.collapsed);
  const toggleCollapsed = useSidebarStore((s) => s.toggle);
  useCommandPaletteShortcut(useCallback(() => setPaletteOpen((o) => !o), []));

  return (
    <OrgProvider organizationId={organizationId}>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-surface focus:px-3 focus:py-2 focus:shadow-(--shadow-pop)">Skip to content</a>
      {/* The rail width snaps (no transition): only transform and opacity are animated (plan rule 5). */}
      <div className={cn("min-h-dvh lg:grid", collapsed ? "lg:grid-cols-[4.5rem_1fr]" : "lg:grid-cols-[16.5rem_1fr]")}>
        <aside className="sticky top-0 hidden h-dvh border-r border-sidebar-border bg-sidebar lg:block">
          <SidebarNav organizationId={organizationId} collapsed={collapsed} onToggleCollapsed={toggleCollapsed} />
        </aside>
        <div className="flex min-w-0 flex-col">
          <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-border bg-background/90 px-4 backdrop-blur-sm sm:px-6">
            <div className="flex items-center gap-2 lg:hidden">
              <Button variant="ghost" size="icon" aria-label="Open navigation" onClick={() => setNavOpen(true)}><Menu /></Button>
              <Logo href="/organizations" />
            </div>
            <div className="hidden min-w-0 flex-1 lg:block"><Breadcrumbs organizationId={organizationId} /></div>
            <div className="ml-auto flex items-center gap-1"><SearchTrigger onOpen={() => setPaletteOpen(true)} /><ThemeToggle /><NotificationBell organizationId={organizationId} /></div>
          </header>
          <VerifyEmailBanner />
          <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6"><OrgGuard organizationId={organizationId}>{children}</OrgGuard></main>
        </div>
      </div>
      <Sheet open={navOpen} onOpenChange={setNavOpen}>
        <SheetContent side="left" className="max-w-72 p-0">
          <div className="sr-only"><SheetHeader title="Navigation" /></div>
          {/* Own header row so the built-in close button never overlaps the org switcher. */}
          <div className="flex h-14 items-center border-b border-sidebar-border bg-sidebar px-4"><Logo href="/organizations" /></div>
          <div className="h-[calc(100%-3.5rem)]"><SidebarNav organizationId={organizationId} onNavigate={() => setNavOpen(false)} /></div>
        </SheetContent>
      </Sheet>
      <CommandPalette organizationId={organizationId} open={paletteOpen} onOpenChange={setPaletteOpen} />
    </OrgProvider>
  );
}
