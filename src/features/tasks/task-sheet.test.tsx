import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TaskSheet } from "./task-sheet";
import type { Task } from "@/types/domain";

vi.mock("next/link", () => ({ default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => <a href={href} {...rest}>{children}</a> }));
vi.mock("@/features/organizations/org-context", () => ({ useOrg: () => ({ organizationId: "o1", can: () => true }) }));
let task: Task | undefined;
let state = { isLoading: false, isError: false };
vi.mock("@/features/projects/hooks", () => ({ useTask: () => ({ data: task, error: null, refetch: vi.fn(), ...state }) }));
vi.mock("./task-properties", () => ({ TaskProperties: () => <div>PROPERTIES</div> }));
vi.mock("./task-subtasks", () => ({ TaskSubtasks: () => <div>SUBTASKS</div> }));
vi.mock("./task-attachments", () => ({ TaskAttachments: () => <div>ATTACHMENTS</div> }));
vi.mock("./task-comments", () => ({ TaskComments: () => <div>COMMENTS</div> }));

const base: Task = { id: "t1", projectId: "p1", sprintId: null, parentTaskId: null, assigneeMembershipId: null, title: "Build login", description: "OAuth later", status: "IN_REVIEW", priority: "URGENT", startDate: null, dueDate: null, createdAt: "" };

describe("TaskSheet", () => {
  beforeEach(() => { task = base; state = { isLoading: false, isError: false }; });

  it("renders nothing while no task is selected", () => {
    render(<TaskSheet projectId="p1" taskId="" onClose={vi.fn()} />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("shows the task with status and priority as icon + text, the working sections, and a link to the full page", () => {
    render(<TaskSheet projectId="p1" taskId="t1" onClose={vi.fn()} />);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Build login" })).toBeInTheDocument();
    expect(screen.getByText("In review")).toBeInTheDocument();
    expect(screen.getByText("Urgent")).toBeInTheDocument();
    expect(screen.getByText("OAuth later")).toBeInTheDocument();
    for (const x of ["PROPERTIES", "SUBTASKS", "ATTACHMENTS", "COMMENTS"]) expect(screen.getByText(x)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Open full page/ })).toHaveAttribute("href", "/organizations/o1/projects/p1/tasks/t1");
  });

  it("closes with Escape", async () => {
    const onClose = vi.fn();
    render(<TaskSheet projectId="p1" taskId="t1" onClose={onClose} />);
    await userEvent.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalled();
  });

  it("shows a skeleton while loading and an error with retry when the task can't be loaded", () => {
    state = { isLoading: true, isError: false };
    const { unmount } = render(<TaskSheet projectId="p1" taskId="t1" onClose={vi.fn()} />);
    expect(screen.getByRole("heading", { name: "Loading task…" })).toBeInTheDocument();
    unmount();
    task = undefined; state = { isLoading: false, isError: true };
    render(<TaskSheet projectId="p1" taskId="t1" onClose={vi.fn()} />);
    expect(screen.getByText("Couldn't load this task")).toBeInTheDocument();
  });
});
