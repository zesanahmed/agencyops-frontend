import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { a11yViolations } from "@/test/axe";
import { stubMatchMedia, stubObservers } from "@/test/dom-stubs";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, replace: vi.fn() }), usePathname: () => "/organizations/o1/my-work", useSearchParams: () => new URLSearchParams() }));
let org: { organizationId: string; membershipId: string | undefined; roleLoading: boolean };
vi.mock("@/features/organizations/org-context", () => ({ useOrg: () => org }));
vi.mock("@/features/auth/auth-provider", () => ({ useAuth: () => ({ user: { name: "Maya Khan" } }) }));
const { work } = vi.hoisted(() => ({ work: vi.fn() }));
vi.mock("./use-org-work", () => ({ useOrgWork: (...a: unknown[]) => work(...a) }));
import { MyWorkView } from "./my-work-view";

const NOW = new Date("2026-12-03T12:00:00Z");
const task = (o: object) => ({ id: "t1", projectId: "p1", projectName: "Website Redesign", parentTaskId: null, title: "Fix hero", status: "TODO", priority: "HIGH", dueDate: null, ...o });
const loaded = (tasks: object[], o: object = {}) => ({ projects: [], totalProjects: 1, scanned: [{}], tasks, isLoading: false, isError: false, projectsTruncated: false, tasksTruncated: false, ...o });

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(NOW);
  stubMatchMedia(); stubObservers();
  org = { organizationId: "o1", membershipId: "m1", roleLoading: false };
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.clearAllMocks(); });

describe("MyWorkView", () => {
  it("greets by name in the page h1 and links to what needs attention", () => {
    work.mockReturnValue(loaded([task({ id: "a", title: "Late one", dueDate: "2026-11-20T00:00:00Z" }), task({ id: "b", title: "Today one", dueDate: "2026-12-03T00:00:00Z" })]));
    render(<MyWorkView />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Maya");
    expect(screen.getByRole("link", { name: "1 overdue task" })).toHaveAttribute("href", "#focus");
    expect(screen.getByRole("link", { name: "1 due today" })).toHaveAttribute("href", "#focus");
  });

  it("asks the backend for the caller's own tasks only", () => {
    work.mockReturnValue(loaded([]));
    render(<MyWorkView />);
    expect(work).toHaveBeenCalledWith("o1", { assigneeMembershipId: "m1", enabled: true });
  });

  it("shows today's focus, due soon and a board with one column per open status", () => {
    work.mockReturnValue(loaded([
      task({ id: "a", title: "Late one", dueDate: "2026-11-20T00:00:00Z" }),
      task({ id: "c", title: "Soon one", dueDate: "2026-12-06T00:00:00Z", status: "IN_PROGRESS" }),
      task({ id: "d", title: "Shipped", status: "DONE" }),
    ]));
    render(<MyWorkView />);
    const focus = screen.getByRole("region", { name: "Today's focus" });
    expect(within(focus).getByText("Late one")).toBeInTheDocument();
    expect(within(screen.getByRole("region", { name: "Due soon" })).getByText("Soon one")).toBeInTheDocument();
    const board = screen.getByTestId("my-board");
    expect(within(board).getAllByRole("region")).toHaveLength(4); // Backlog, To do, In progress, In review
    expect(within(board).queryByText("Shipped")).not.toBeInTheDocument(); // done work is a count, not a column
    expect(within(screen.getByText("Completed").closest("div")!.parentElement as HTMLElement).getByText("1")).toBeInTheDocument();
  });

  it("opens a card in its project's task panel", async () => {
    work.mockReturnValue(loaded([task({ id: "t9", projectId: "p7", title: "Wire up billing" })]));
    render(<MyWorkView />);
    await userEvent.click(within(screen.getByTestId("my-board")).getByRole("button", { name: "Wire up billing" }));
    expect(push).toHaveBeenCalledWith("/organizations/o1/projects/p7?tab=tasks&task=t9");
  });

  it("says so when nothing is overdue or due today", () => {
    work.mockReturnValue(loaded([task({ dueDate: "2027-02-01T00:00:00Z" })]));
    render(<MyWorkView />);
    expect(screen.getByText(/Nothing is due today/)).toBeInTheDocument();
    expect(screen.getByText("Nothing is overdue or due today.")).toBeInTheDocument();
  });

  it("shows an empty state when nothing is assigned", () => {
    work.mockReturnValue(loaded([]));
    render(<MyWorkView />);
    expect(screen.getByText("Nothing assigned to you")).toBeInTheDocument();
    expect(screen.getByText("You're all caught up.")).toBeInTheDocument();
  });

  it("keeps the banner and shows an error when loading fails or the membership is unknown", () => {
    work.mockReturnValue(loaded([], { isError: true }));
    const { unmount } = render(<MyWorkView />);
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
    expect(screen.getByText("Couldn't load your work")).toBeInTheDocument();
    unmount();
    org = { organizationId: "o1", membershipId: undefined, roleLoading: false };
    work.mockReturnValue(loaded([]));
    render(<MyWorkView />);
    expect(screen.getByText(/Couldn't work out your membership/)).toBeInTheDocument();
  });

  it("has no accessibility violations", async () => {
    work.mockReturnValue(loaded([task({ id: "a", dueDate: "2026-11-20T00:00:00Z" }), task({ id: "b", status: "IN_REVIEW", dueDate: "2026-12-05T00:00:00Z" })]));
    const { container } = render(<MyWorkView />);
    expect(await a11yViolations(container)).toEqual([]);
  });
});
