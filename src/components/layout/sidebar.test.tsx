import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

let role: "OWNER" | "MANAGER" | "TEAM_MEMBER" | undefined = "OWNER";
let permissions: string[] | undefined;
vi.mock("next/navigation", () => ({ usePathname: () => "/organizations/o1" }));
let overdue = 0;
vi.mock("./org-switcher", () => ({ OrgSwitcher: () => null }));
vi.mock("./sidebar-user", () => ({ SidebarUser: () => null }));
vi.mock("./use-overdue-count", () => ({ useMyOverdueCount: () => overdue }));
vi.mock("@/lib/api/services", () => ({ notificationApi: { list: vi.fn().mockResolvedValue({ items: [], meta: { total: 0 } }) } }));
vi.mock("@/features/organizations/hooks", () => ({
  qk: { notifications: () => ["n"] },
  useOrganization: () => ({ isSuccess: true }),
  useOrgMembership: () => ({ role, permissions, membershipId: "m1", isLoading: false }),
}));

import { a11yViolations } from "@/test/axe";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarNav } from "./sidebar";

const renderNav = (props: Partial<React.ComponentProps<typeof SidebarNav>> = {}) =>
  render(<QueryClientProvider client={new QueryClient()}><TooltipProvider><SidebarNav organizationId="o1" {...props} /></TooltipProvider></QueryClientProvider>);
const has = (name: string) => screen.queryByRole("link", { name }) !== null;

describe("SidebarNav permission gating (UX only; the server enforces)", () => {
  it("owners and managers see Clients and Invoices", () => {
    for (const r of ["OWNER", "MANAGER"] as const) { role = r; permissions = undefined; const { unmount } = renderNav(); expect(has("Clients")).toBe(true); expect(has("Invoices")).toBe(true); unmount(); }
  });
  it("team members see Clients and Client requests (read-only) but not Invoices", () => {
    role = "TEAM_MEMBER"; permissions = undefined;
    renderNav();
    expect(has("Clients")).toBe(true);
    expect(has("Client requests")).toBe(true);
    expect(has("Invoices")).toBe(false);
    expect(has("Projects")).toBe(true);
  });
  it("the server's permission list wins over the role matrix", () => {
    role = "OWNER"; permissions = ["project:read", "client:read"];
    renderNav();
    expect(has("Clients")).toBe(true);
    expect(has("Client requests")).toBe(false);
    expect(has("Invoices")).toBe(false);
  });
  it("a group with nothing visible disappears", () => {
    role = "TEAM_MEMBER"; permissions = ["project:read"];
    renderNav();
    expect(screen.queryByText("Business")).not.toBeInTheDocument();
  });
  it("marks the current page and groups the nav as Workspace / People / Business / Account", () => {
    role = "OWNER"; permissions = undefined; overdue = 0;
    renderNav();
    expect(screen.getByRole("link", { name: "Overview" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Projects" })).not.toHaveAttribute("aria-current");
    for (const g of ["Workspace", "People", "Business", "Account"]) expect(screen.getByText(g)).toBeInTheDocument();
  });
  it("shows the caller's overdue count on My work, with a text alternative", () => {
    role = "OWNER"; permissions = undefined; overdue = 3;
    renderNav();
    expect(screen.getByRole("link", { name: /My work.*3 overdue/ })).toBeInTheDocument();
  });
  it("shows no badge when nothing is overdue", () => {
    role = "OWNER"; permissions = undefined; overdue = 0;
    renderNav();
    expect(screen.getByRole("link", { name: "My work" })).toBeInTheDocument();
  });
  it("collapsed: icons only, every link keeps its accessible name, no group headings", () => {
    role = "OWNER"; permissions = undefined; overdue = 0;
    renderNav({ collapsed: true, onToggleCollapsed: () => {}, showBrand: true });
    expect(screen.getByRole("link", { name: "Projects" })).toBeInTheDocument();
    expect(screen.queryByText("Workspace")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Expand sidebar" })).toHaveAttribute("aria-pressed", "true");
  });
  it("Home page is the first link of the scrolling list, and All organizations is not a sidebar link", () => {
    role = "OWNER"; permissions = undefined; overdue = 0;
    renderNav();
    const links = within(screen.getByRole("navigation", { name: "Primary" })).getAllByRole("link");
    expect(links[0]).toHaveAccessibleName("Home page");
    expect(links[0]).toHaveAttribute("href", "/");
    expect(links[0]).not.toHaveAttribute("aria-current");
    expect(links[1]).toHaveAccessibleName("Overview");
    expect(screen.queryByRole("link", { name: "All organizations" })).not.toBeInTheDocument();
  });
  it("the logo row (desktop sidebar only) links to the landing page, expanded and collapsed", () => {
    role = "OWNER"; permissions = undefined; overdue = 0;
    const a = renderNav({ showBrand: true });
    expect(screen.getByRole("link", { name: "AgencyOps home" })).toHaveAttribute("href", "/");
    a.unmount();
    const b = renderNav({ showBrand: true, collapsed: true, onToggleCollapsed: () => {} });
    expect(screen.getByRole("link", { name: "AgencyOps home" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "Home page" })).toBeInTheDocument(); // icon-only rail keeps the name
    b.unmount();
    renderNav(); // mobile sheet: it has its own header row, so no second logo here
    expect(screen.queryByRole("link", { name: "AgencyOps home" })).not.toBeInTheDocument();
  });
  it("the collapse button sits in the logo row next to the logo and calls back", () => {
    role = "OWNER"; permissions = undefined; overdue = 0;
    const toggle = vi.fn();
    renderNav({ onToggleCollapsed: toggle, showBrand: true });
    const row = screen.getByRole("link", { name: "AgencyOps home" }).parentElement as HTMLElement;
    const button = within(row).getByRole("button", { name: "Collapse sidebar" });
    button.click();
    expect(toggle).toHaveBeenCalledTimes(1);
    // nothing else on the sidebar toggles it any more
    expect(screen.getAllByRole("button", { name: /sidebar/i })).toHaveLength(1);
  });
  it("collapsed: the same button expands, and the mobile sheet (no handler) has no toggle", () => {
    role = "OWNER"; permissions = undefined; overdue = 0;
    const { unmount } = renderNav({ collapsed: true, onToggleCollapsed: () => {}, showBrand: true });
    expect(screen.getByRole("button", { name: "Expand sidebar" })).toHaveAttribute("aria-pressed", "true");
    unmount();
    renderNav();
    expect(screen.queryByRole("button", { name: /sidebar/i })).not.toBeInTheDocument();
  });
  it("has no axe violations expanded or collapsed (nav landmark, named links, badge text)", async () => {
    role = "OWNER"; permissions = undefined; overdue = 2;
    const a = renderNav({ onToggleCollapsed: () => {}, showBrand: true });
    expect(await a11yViolations(a.container)).toEqual([]);
    a.unmount();
    const b = renderNav({ collapsed: true, onToggleCollapsed: () => {}, showBrand: true });
    expect(await a11yViolations(b.container)).toEqual([]);
  });
});
