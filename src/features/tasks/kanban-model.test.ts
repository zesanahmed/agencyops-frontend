import { describe, expect, it } from "vitest";
import { groupByStatus, isTaskStatus, movePage, withStatus } from "./kanban-model";
import type { Task } from "@/types/domain";

const t = (o: Partial<Task>): Task => ({ id: "t", projectId: "p", sprintId: null, parentTaskId: null, assigneeMembershipId: null, title: "T", description: null, status: "TODO", priority: "MEDIUM", startDate: null, dueDate: null, createdAt: "", ...o });

describe("kanban model", () => {
  it("groups top-level tasks by status, keeps order and drops subtasks", () => {
    const g = groupByStatus([t({ id: "a", status: "DONE" }), t({ id: "b", status: "TODO" }), t({ id: "c", status: "DONE" }), t({ id: "s", status: "TODO", parentTaskId: "a" })]);
    expect(g.DONE.map((x) => x.id)).toEqual(["a", "c"]);
    expect(g.TODO.map((x) => x.id)).toEqual(["b"]);
    expect(g.BACKLOG).toEqual([]);
    expect(Object.keys(g)).toEqual(["BACKLOG", "TODO", "IN_PROGRESS", "IN_REVIEW", "DONE"]);
  });

  it("changes only the moved task's status, without mutating the input", () => {
    const list = [t({ id: "a" }), t({ id: "b" })];
    const next = withStatus(list, "a", "DONE");
    expect(next.map((x) => x.status)).toEqual(["DONE", "TODO"]);
    expect(list[0].status).toBe("TODO");
  });

  it("returns the same array for an unknown task or an unchanged status", () => {
    const list = [t({ id: "a" })];
    expect(withStatus(list, "zzz", "DONE")).toBe(list);
    expect(withStatus(list, "a", "TODO")).toBe(list);
  });

  it("moves a task inside a cached page and leaves other shapes alone", () => {
    const page = { items: [t({ id: "a" })], meta: { total: 1 } };
    expect(movePage(page, "a", "IN_REVIEW")).toEqual({ items: [expect.objectContaining({ id: "a", status: "IN_REVIEW" })], meta: { total: 1 } });
    expect(movePage(undefined, "a", "DONE")).toBeUndefined();
    expect(movePage(page, "a", "TODO")).toBe(page);
  });

  it("recognises task statuses", () => {
    expect(isTaskStatus("DONE")).toBe(true);
    expect(isTaskStatus("ARCHIVED")).toBe(false);
    expect(isTaskStatus(undefined)).toBe(false);
  });
});
