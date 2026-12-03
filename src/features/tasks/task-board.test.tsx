import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { DragEndEvent } from "@dnd-kit/core";
import { a11yViolations } from "@/test/axe";
import { stubMatchMedia, stubObservers } from "@/test/dom-stubs";
import { TaskBoard } from "./task-board";
import { TaskList } from "./task-list";
import type { Task } from "@/types/domain";

let canUpdate = true;
let query = "";
const replace = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace, push: vi.fn() }), usePathname: () => "/organizations/o1/projects/p1", useSearchParams: () => new URLSearchParams(query) }));
vi.mock("next/link", () => ({ default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => <a href={href} {...rest}>{children}</a> }));
vi.mock("@/features/organizations/org-context", () => ({
  useOrg: () => ({ organizationId: "o1", role: "MANAGER", membershipId: "m-me", can: () => canUpdate }),
  Can: ({ children }: { children: React.ReactNode }) => children,
}));
vi.mock("@/features/members/use-member-directory", () => ({
  useMemberDirectory: () => ({ list: [{ id: "m-me", name: "Me" }, { id: "m2", name: "Ben Ray" }], nameOf: (id: string) => ({ "m-me": "Me", m2: "Ben Ray" }[id] ?? "Former member") }),
}));
const calls: Record<string, unknown>[] = [];
let tasks: Task[] = [];
let total: number | null = null;
let state = { isLoading: false, isError: false };
vi.mock("@/features/projects/hooks", () => ({
  useTasks: (_o: string, _p: string, q: Record<string, unknown>) => { calls.push(q); return { data: { items: tasks, meta: { page: 1, limit: 100, total: total ?? tasks.length, totalPages: 1 } }, error: null, refetch: vi.fn(), ...state }; },
  useSprints: () => ({ data: { items: [] } }),
}));
const mutate = vi.fn();
vi.mock("./hooks", () => ({ useMoveTask: () => ({ mutate }) }));
vi.mock("./task-form-dialog", () => ({ CreateTaskDialog: () => <button>New task</button> }));
vi.mock("./task-sheet", () => ({ TaskSheet: ({ taskId }: { taskId: string }) => (taskId ? <div>SHEET {taskId}</div> : null) }));

let dnd: { onDragEnd?: (e: DragEndEvent) => void } = {};
vi.mock("@dnd-kit/core", async (orig) => {
  const real = await orig<typeof import("@dnd-kit/core")>();
  return { ...real, DndContext: (props: React.ComponentProps<typeof real.DndContext>) => { dnd = props as typeof dnd; return <real.DndContext {...props} />; } };
});

const task = (o: Partial<Task>): Task => ({ id: "t", projectId: "p1", sprintId: null, parentTaskId: null, assigneeMembershipId: null, title: "T", description: null, status: "TODO", priority: "MEDIUM", startDate: null, dueDate: null, createdAt: "", ...o });
const drop = (id: string, over: string | null) => act(() => dnd.onDragEnd?.({ active: { id }, over: over ? { id: over } : null } as unknown as DragEndEvent));

describe("TaskBoard", () => {
  beforeEach(() => {
    stubMatchMedia(); stubObservers();
    canUpdate = true; query = ""; total = null; calls.length = 0; mutate.mockReset(); replace.mockReset();
    state = { isLoading: false, isError: false };
    tasks = [
      task({ id: "a", title: "Design login", status: "TODO", priority: "HIGH", assigneeMembershipId: "m2", subtaskCount: 4, doneSubtaskCount: 1, commentCount: 2 }),
      task({ id: "b", title: "Ship it", status: "DONE" }),
      task({ id: "c", title: "Write docs", status: "IN_REVIEW" }),
      task({ id: "s", title: "A subtask", status: "TODO", parentTaskId: "a" }),
    ];
  });

  it("shows one column per status with counts, putting each task in its own column and leaving subtasks out", () => {
    render(<TaskBoard projectId="p1" />);
    const todo = screen.getByRole("region", { name: "To do, 1 task" });
    expect(within(todo).getByText("Design login")).toBeInTheDocument();
    expect(within(todo).getByLabelText("1 of 4 subtasks done")).toBeInTheDocument();
    expect(within(todo).getByLabelText("Ben Ray")).toBeInTheDocument();
    expect(within(screen.getByRole("region", { name: "Done, 1 task" })).getByText("Ship it")).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Backlog, 0 tasks" })).toHaveTextContent("No tasks");
    expect(screen.queryByText("A subtask")).not.toBeInTheDocument();
  });

  it("loads one page of 100 tasks sorted by priority and applies the URL filters, ignoring a stray status filter", () => {
    query = "priority=HIGH&search=log&sprint=s1&assignee=m2&status=DONE";
    render(<TaskBoard projectId="p1" />);
    expect(calls.at(-1)).toMatchObject({ page: 1, limit: 100, priority: "HIGH", search: "log", sprintId: "s1", assigneeMembershipId: "m2", sortBy: "priority", sortOrder: "desc" });
    expect(calls.at(-1)).not.toHaveProperty("status");
    expect(screen.queryByLabelText("Filter by status")).not.toBeInTheDocument();
  });

  it("opens the task panel through the URL when a card is clicked", async () => {
    render(<TaskBoard projectId="p1" />);
    await userEvent.click(screen.getByRole("button", { name: "Design login" }));
    expect(replace).toHaveBeenCalledWith("/organizations/o1/projects/p1?task=a", { scroll: false });
  });

  it("renders the panel for ?task=", () => {
    query = "task=a";
    render(<TaskBoard projectId="p1" />);
    expect(screen.getByText("SHEET a")).toBeInTheDocument();
  });

  it("changes the status when a card is dropped on another column", () => {
    render(<TaskBoard projectId="p1" />);
    drop("a", "IN_PROGRESS");
    expect(mutate).toHaveBeenCalledWith({ id: "a", status: "IN_PROGRESS" });
  });

  it("does nothing for a drop on the same column, outside any column, or on an unknown target", () => {
    render(<TaskBoard projectId="p1" />);
    drop("a", "TODO"); drop("a", null); drop("a", "nonsense"); drop("ghost", "DONE");
    expect(mutate).not.toHaveBeenCalled();
  });

  it("is read-only without task:update: no move handles and drops are ignored", () => {
    canUpdate = false;
    render(<TaskBoard projectId="p1" />);
    expect(screen.queryByRole("button", { name: /Move task/ })).not.toBeInTheDocument();
    drop("a", "DONE");
    expect(mutate).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Design login" })).toBeInTheDocument();
  });

  it("gives every card a keyboard drag handle when moving is allowed", () => {
    render(<TaskBoard projectId="p1" />);
    expect(screen.getByRole("button", { name: "Move task: Design login" })).toHaveAttribute("aria-roledescription", "draggable");
  });

  it("says when the board shows only part of the project's tasks", () => {
    total = 240;
    render(<TaskBoard projectId="p1" />);
    expect(screen.getByText(/Showing the first 4 of 240 tasks/)).toBeInTheDocument();
  });

  it("explains an empty project, and an empty filter result with a way out", async () => {
    tasks = [];
    const { unmount } = render(<TaskBoard projectId="p1" />);
    expect(screen.getByText("No tasks yet")).toBeInTheDocument();
    unmount();
    query = "priority=URGENT";
    render(<TaskBoard projectId="p1" />);
    await userEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(replace).toHaveBeenCalledWith("/organizations/o1/projects/p1", { scroll: false });
  });

  it("shows an error state with retry", () => {
    state = { isLoading: false, isError: true };
    render(<TaskBoard projectId="p1" />);
    expect(screen.getByText("Couldn't load tasks")).toBeInTheDocument();
  });

  it("switches views through the URL, dropping view-specific params", async () => {
    query = "tab=tasks";
    render(<TaskBoard projectId="p1" />);
    expect(screen.getByRole("button", { name: "Board" })).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(screen.getByRole("button", { name: "List" }));
    expect(replace).toHaveBeenCalledWith("/organizations/o1/projects/p1?tab=tasks&view=list", { scroll: false });
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<TaskBoard projectId="p1" />);
    expect(await a11yViolations(container)).toEqual([]);
  });
});

describe("TaskList (Tasks tab)", () => {
  beforeEach(() => { stubMatchMedia(); stubObservers(); canUpdate = true; tasks = [task({ id: "a" })]; total = null; state = { isLoading: false, isError: false }; replace.mockReset(); });
  it("opens on the board by default and on the list with ?view=list", () => {
    query = "";
    const { unmount } = render(<TaskList projectId="p1" />);
    expect(screen.getByTestId("task-board")).toBeInTheDocument();
    unmount();
    query = "view=list";
    render(<TaskList projectId="p1" />);
    expect(screen.queryByTestId("task-board")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Sort tasks")).toBeInTheDocument();
  });
});
