import { describe, expect, it } from "vitest";
import { countOverdue } from "./use-overdue-count";

const NOW = new Date("2026-12-03T10:00:00Z").getTime();

describe("countOverdue", () => {
  it("counts open tasks past their due day only", () => {
    expect(countOverdue([
      { status: "TODO", dueDate: "2026-12-01T00:00:00Z" },
      { status: "IN_PROGRESS", dueDate: "2026-11-20T00:00:00Z" },
      { status: "DONE", dueDate: "2026-11-20T00:00:00Z" },
      { status: "TODO", dueDate: "2026-12-10T00:00:00Z" },
      { status: "TODO", dueDate: null },
    ], NOW)).toBe(2);
  });
  it("a task due today is not overdue", () => {
    expect(countOverdue([{ status: "TODO", dueDate: "2026-12-03T00:00:00Z" }], NOW)).toBe(0);
  });
  it("is 0 for an empty list", () => expect(countOverdue([], NOW)).toBe(0));
});
