import { describe, expect, it } from "vitest";
import { summarizeMyWork, workLine } from "./my-work-metrics";

const NOW = new Date("2026-12-03T12:00:00Z").getTime();
const t = (id: string, status: string, dueDate: string | null, parentTaskId: string | null = null) => ({ id, status: status as never, dueDate, parentTaskId });

describe("summarizeMyWork", () => {
  const tasks = [
    t("late-old", "TODO", "2026-11-20T00:00:00Z"),
    t("late-new", "IN_PROGRESS", "2026-12-01T00:00:00Z"),
    t("today", "TODO", "2026-12-03T00:00:00Z"),
    t("soon-b", "TODO", "2026-12-08T00:00:00Z"),
    t("soon-a", "IN_REVIEW", "2026-12-05T00:00:00Z"),
    t("far", "TODO", "2027-01-20T00:00:00Z"),
    t("nodate", "BACKLOG", null),
    t("done-late", "DONE", "2026-11-01T00:00:00Z"),
    t("sub", "TODO", "2026-11-01T00:00:00Z", "late-old"),
  ];
  const s = summarizeMyWork(tasks, NOW);

  it("puts overdue first (oldest due first), then due today", () => expect(s.focus.map((x) => x.id)).toEqual(["late-old", "late-new", "today"]));
  it("counts overdue and due today separately", () => { expect(s.overdue).toBe(2); expect(s.dueToday).toBe(1); });
  it("lists due soon as 1-7 days out, soonest first, without today or overdue", () => expect(s.dueSoon.map((x) => x.id)).toEqual(["soon-a", "soon-b"]));
  it("never counts a finished task as open or overdue, and leaves subtasks out", () => {
    expect(s.open.map((x) => x.id)).not.toContain("done-late");
    expect(s.open.map((x) => x.id)).not.toContain("sub");
    expect(s.open).toHaveLength(7);
    expect(s.doneCount).toBe(1);
  });
  it("handles no tasks", () => expect(summarizeMyWork([], NOW)).toMatchObject({ open: [], focus: [], dueSoon: [], doneCount: 0 }));
});

describe("workLine", () => {
  it("asks for attention when something is overdue or due today", () => expect(workLine({ overdue: 1, dueToday: 0, open: [1] })).toEqual({ kind: "attention", overdue: 1, dueToday: 0 }));
  it("is calm when tasks are open but nothing is due", () => expect(workLine({ overdue: 0, dueToday: 0, open: [1, 2] })).toEqual({ kind: "calm", open: 2 }));
  it("is clear when nothing is open", () => expect(workLine({ overdue: 0, dueToday: 0, open: [] })).toEqual({ kind: "clear" }));
});
