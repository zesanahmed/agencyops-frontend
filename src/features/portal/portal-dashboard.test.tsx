import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { usePortalAuthStore } from "@/stores/portal-auth-store";
import { a11yViolations } from "@/test/axe";
import { stubMatchMedia, stubObservers } from "@/test/dom-stubs";
import type { Invoice, PortalProject } from "@/types/domain";

vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn() }), usePathname: () => "/client", useSearchParams: () => new URLSearchParams() }));
const { projects, invoices } = vi.hoisted(() => ({
  projects: { list: vi.fn(), get: vi.fn(), updates: vi.fn() },
  invoices: { list: vi.fn() },
}));
vi.mock("@/lib/api/services", () => ({ portalProjectsApi: projects, portalInvoicesApi: invoices, portalAuthApi: {} }));

import { PortalDashboard } from "./portal-dashboard";
import { PortalProjectDetail } from "./portal-project-detail";
import { PortalAuthProvider } from "./portal-auth-provider";
import { ProgressRing } from "@/components/shared/progress-ring";

const wrap = (ui: React.ReactElement) => render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><PortalAuthProvider>{ui}</PortalAuthProvider></QueryClientProvider>);
const meta = (total: number) => ({ page: 1, limit: 50, total, totalPages: 1 });
const proj = (o: Partial<PortalProject> = {}): PortalProject => ({ id: "p1", name: "Website", description: null, status: "ACTIVE", startDate: null, dueDate: null, progress: { totalTasks: 10, completedTasks: 4, percentComplete: 40, byStatus: { DONE: 4, TODO: 6 } }, ...o });
const inv = (o: Partial<Invoice> = {}): Invoice => ({ id: "i1", number: "INV-0001", status: "OPEN", clientId: "", projectId: null, issueDate: "2026-10-01T00:00:00Z", dueDate: "2099-01-01T00:00:00Z", currency: "usd", subtotalCents: 10000, taxCents: 0, discountCents: 0, totalCents: 10000, notes: null, sentAt: null, paidAt: null, voidedAt: null, pdfUrl: null, pdfGeneratedAt: null, createdAt: "", items: [], payments: [], ...o });

beforeEach(() => {
  stubMatchMedia(); stubObservers();
  for (const g of [projects, invoices]) Object.values(g).forEach((f) => f.mockReset());
  usePortalAuthStore.setState({ accessToken: "t", status: "authenticated", signedOut: false, contact: { id: "k1", name: "Dana Reyes", email: "d@n.io", jobTitle: null, clientOrganizationName: "Northwind", organizationName: "Brightline Studio" } });
});

describe("ProgressRing", () => {
  it("exposes the value to assistive tech and shows it as text", () => {
    render(<ProgressRing percent={40.4} label="Overall progress" />);
    const ring = screen.getByRole("progressbar", { name: "Overall progress" });
    expect(ring).toHaveAttribute("aria-valuenow", "40");
    expect(within(ring).getByText("40%")).toBeInTheDocument();
  });
  it("clamps out-of-range values and draws no arc at 0%", () => {
    const { container, rerender } = render(<ProgressRing percent={140} label="r" />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
    rerender(<ProgressRing percent={-5} label="r" />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "0");
    expect(container.querySelectorAll("circle")).toHaveLength(1);
  });
});

describe("PortalDashboard (redesigned)", () => {
  it("shows the overall ring and the invoice status rows", async () => {
    projects.list.mockResolvedValue([proj(), proj({ id: "p2", progress: { totalTasks: 10, completedTasks: 6, percentComplete: 60, byStatus: {} } })]);
    invoices.list.mockResolvedValue({ items: [inv(), inv({ id: "i2", status: "PAID", totalCents: 25000 })], meta: meta(2) });
    wrap(<PortalDashboard />);
    expect(await screen.findByRole("progressbar", { name: "Overall progress" })).toHaveAttribute("aria-valuenow", "50");
    expect(screen.getByText("tasks completed").closest("div")!.parentElement).toHaveTextContent("10");
    const card = screen.getByRole("region", { name: "Invoices" });
    expect(within(card).getByText("Awaiting payment")).toBeInTheDocument(); // status badge keeps its icon + text label
    expect(within(card).getByText("Paid")).toBeInTheDocument();
    expect(within(card).getByText("$250.00")).toBeInTheDocument();
  });

  it("flags overdue invoices in the banner link", async () => {
    projects.list.mockResolvedValue([proj()]);
    invoices.list.mockResolvedValue({ items: [inv({ dueDate: "2020-01-01T00:00:00Z" })], meta: meta(1) });
    wrap(<PortalDashboard />);
    const link = await screen.findByRole("link", { name: /1 invoice is awaiting payment/ });
    expect(link).toHaveAttribute("href", "/client/invoices");
    expect(link).toHaveTextContent("1 overdue");
  });

  it("notes when the invoice summary covers only the latest invoices", async () => {
    projects.list.mockResolvedValue([proj()]);
    invoices.list.mockResolvedValue({ items: [inv()], meta: meta(80) });
    wrap(<PortalDashboard />);
    expect(await screen.findByText("Based on your latest 1 invoices.")).toBeInTheDocument();
  });

  it("has no accessibility violations", async () => {
    projects.list.mockResolvedValue([proj()]);
    invoices.list.mockResolvedValue({ items: [inv()], meta: meta(1) });
    const { container } = wrap(<PortalDashboard />);
    await screen.findByRole("progressbar", { name: "Overall progress" });
    expect(await a11yViolations(container)).toEqual([]);
  });
});

describe("PortalProjectDetail timeline", () => {
  it("lists the start, the latest updates and the due date", async () => {
    projects.get.mockResolvedValue(proj({ startDate: "2026-09-01T00:00:00Z", dueDate: "2027-01-15T00:00:00Z" }));
    projects.updates.mockResolvedValue({ items: [{ id: "u1", title: "Homepage approved", body: "", createdAt: "2026-11-02T10:00:00Z" }], meta: meta(1) });
    wrap(<PortalProjectDetail projectId="p1" />);
    const tl = await screen.findByRole("region", { name: "Timeline" });
    expect(within(tl).getByText("Project start")).toBeInTheDocument();
    expect(await within(tl).findByText("Homepage approved")).toBeInTheDocument();
    expect(within(tl).getByText("Due date")).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Project progress" })).toHaveAttribute("aria-valuenow", "40");
  });
});
