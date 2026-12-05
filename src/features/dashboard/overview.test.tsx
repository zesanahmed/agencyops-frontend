import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { a11yViolations } from "@/test/axe";
import { stubMatchMedia, stubObservers } from "@/test/dom-stubs";
import type { Activity, Invoice, Project } from "@/types/domain";

let perms = new Set<string>(["invoice:read", "client:read", "activity:read", "project:create"]);
vi.mock("@/features/organizations/org-context", () => ({
  useOrg: () => ({ organizationId: "o1", can: (p: string) => perms.has(p) }),
  Can: ({ permission, children }: { permission: string; children: React.ReactNode }) => (perms.has(permission) ? <>{children}</> : null),
}));
vi.mock("@/features/auth/auth-provider", () => ({ useAuth: () => ({ user: { name: "Alex Rahman" } }) }));
vi.mock("@/features/projects/project-form-dialog", () => ({ CreateProjectDialog: () => <button>New project</button> }));
vi.mock("@/stores/auth-store", async (orig) => {
  const m = await orig<typeof import("@/stores/auth-store")>();
  return { ...m, useAuthStore: Object.assign((sel: (s: { status: string }) => unknown) => sel({ status: "authenticated" }), m.useAuthStore) };
});
const { work, api } = vi.hoisted(() => ({ work: vi.fn(), api: { invoices: vi.fn(), activity: vi.fn(), clients: vi.fn() } }));
vi.mock("./use-org-work", () => ({ useOrgWork: () => work() }));
vi.mock("@/lib/api/services", () => ({ invoiceApi: { list: api.invoices }, activityApi: { list: api.activity }, clientApi: { list: api.clients } }));
import { Overview } from "./overview";

const NOW = new Date("2026-12-03T12:00:00Z");
const counts = (n: number) => ({ BACKLOG: 0, TODO: n, IN_PROGRESS: 0, IN_REVIEW: 0, DONE: n });
const project = (o: Partial<Project>): Project => ({ id: "p1", name: "Website Redesign", slug: "w", description: null, status: "ACTIVE", startDate: null, dueDate: null, createdAt: "2026-12-01T00:00:00Z", updatedAt: "", taskCounts: counts(4), ...o });
const task = (o: object) => ({ id: "t1", projectId: "p1", projectName: "Website Redesign", parentTaskId: null, title: "Fix hero", status: "TODO", priority: "HIGH", dueDate: "2026-11-20T00:00:00Z", ...o });
const inv = (o: Partial<Invoice>): Invoice => ({ id: "i1", number: "INV-0042", status: "OPEN", clientId: "c1", projectId: null, issueDate: "", dueDate: "2026-11-14T00:00:00Z", currency: "usd", subtotalCents: 0, taxCents: 0, discountCents: 0, totalCents: 480000, notes: null, sentAt: null, paidAt: null, voidedAt: null, pdfUrl: null, pdfGeneratedAt: null, createdAt: "2026-11-01T00:00:00Z", items: [], payments: [], ...o });
const act = (o: Partial<Activity>): Activity => ({ id: "a1", action: "task.status_changed", entityType: "Task", entityId: "t1", projectId: "p1", taskId: "t1", actor: { membershipId: "m1", name: "Maya" }, summary: "Maya completed Landing QA", metadata: {}, createdAt: "2026-12-03T11:00:00Z", ...o });
const page = <T,>(items: T[]) => ({ items, meta: { page: 1, limit: 100, total: items.length, totalPages: 1 } });
const loaded = (o: object = {}) => ({ projects: [project({})], totalProjects: 1, scanned: [project({})], tasks: [task({})], isLoading: false, isError: false, projectsTruncated: false, tasksTruncated: false, ...o });
const wrap = () => render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><Overview /></QueryClientProvider>);

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(NOW);
  stubMatchMedia();
  stubObservers();
  perms = new Set(["invoice:read", "client:read", "activity:read", "project:create"]);
  work.mockReturnValue(loaded());
  api.invoices.mockResolvedValue(page([inv({}), inv({ id: "i2", number: "INV-0043", status: "PAID", totalCents: 215000, paidAt: "2026-12-02T10:00:00Z", createdAt: "2026-11-02T00:00:00Z", dueDate: "2026-12-12T00:00:00Z" })]));
  api.activity.mockResolvedValue(page([act({}), act({ id: "a2", summary: "Sprint 4 started", actor: null, action: "sprint.started" })]));
  api.clients.mockResolvedValue(page([{ id: "c1", name: "Acme Corp" }]));
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.clearAllMocks(); });

describe("Overview dashboard", () => {
  it("greets the user and says what needs attention, with links", async () => {
    wrap();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Alex");
    const tasks = await screen.findByRole("link", { name: "1 overdue task" });
    expect(tasks).toHaveAttribute("href", "/organizations/o1/projects");
    expect(screen.getByRole("link", { name: "1 overdue invoice" })).toHaveAttribute("href", "/organizations/o1/invoices?status=OPEN");
    expect(screen.getByText(/need you today/)).toBeInTheDocument();
  });

  it("says everything is fine when nothing is overdue", async () => {
    work.mockReturnValue(loaded({ tasks: [task({ dueDate: "2026-12-20T00:00:00Z" })] }));
    api.invoices.mockResolvedValue(page([inv({ dueDate: "2026-12-20T00:00:00Z" })]));
    wrap();
    expect(await screen.findByText(/all caught up/i)).toBeInTheDocument();
  });

  it("shows KPIs, the status legend with counts, labelled weekly bars, recent activity and the invoice table", async () => {
    wrap();
    await screen.findAllByText("Acme Corp");
    expect(screen.getByText("Active projects")).toBeInTheDocument();
    expect(screen.getByText("Tasks completed")).toBeInTheDocument();
    expect(screen.getByText("$2,150", { selector: "p" })).toBeInTheDocument(); // paid this month
    expect(screen.getByText("$4,800 outstanding")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /^1 project\. Active 1/ })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /Events per day this week\. .*Thu 2/ })).toBeInTheDocument();
    expect(screen.getByText("Maya")).toBeInTheDocument();
    const row = screen.getByRole("row", { name: /INV-0042/ });
    expect(within(row).getByText("Acme Corp")).toBeInTheDocument();
    expect(within(row).getByText("$4,800.00")).toBeInTheDocument();
    expect(within(row).getByText("Overdue")).toBeInTheDocument();
    expect(within(screen.getByRole("row", { name: /INV-0043/ })).getByText("Paid")).toBeInTheDocument();
  });

  it("stacks Project status above Weekly activity in one column, with Recent activity as the separate right-hand column", async () => {
    wrap();
    await screen.findByText("Weekly activity");
    const card = (name: string) => screen.getByRole("region", { name }) as HTMLElement;
    const left = card("Project status").parentElement as HTMLElement;
    expect(card("Weekly activity").parentElement).toBe(left);
    expect(left.firstElementChild).toBe(card("Project status")); // status first, weekly below it
    expect(left.contains(card("Recent activity"))).toBe(false);
    expect(card("Recent activity").parentElement).toBe(left.parentElement); // same grid, next column
  });

  it("each status gets a row with its share bar, count and percent", async () => {
    wrap();
    const active = (await screen.findByText("Active", { selector: "span" })).closest("li") as HTMLElement;
    expect(within(active).getByText("1")).toBeInTheDocument();
    expect(within(active).getByText("100%")).toBeInTheDocument();
  });

  it("leaves out money and invoice widgets, and makes no invoice or client request, without invoice access", async () => {
    perms = new Set(["activity:read"]);
    wrap();
    await screen.findByText("Weekly activity");
    expect(screen.queryByText("Paid this month")).not.toBeInTheDocument();
    expect(screen.queryByText("Recent invoices")).not.toBeInTheDocument();
    expect(api.invoices).not.toHaveBeenCalled();
    expect(api.clients).not.toHaveBeenCalled();
  });

  it("keeps the banner above the empty state when there are no projects", () => {
    work.mockReturnValue(loaded({ projects: [], totalProjects: 0, scanned: [], tasks: [] }));
    wrap();
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
    expect(screen.getByText("Start with a project")).toBeInTheDocument();
  });

  it("has no axe violations", async () => {
    const { container } = wrap();
    await screen.findAllByText("Acme Corp");
    expect(await a11yViolations(container)).toEqual([]);
  });
});
