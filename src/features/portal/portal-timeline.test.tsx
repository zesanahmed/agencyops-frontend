import { describe, expect, it } from "vitest";
import { buildTimeline } from "./portal-timeline";

const NOW = new Date("2026-12-03T12:00:00Z").getTime();
const upd = (id: string, createdAt: string) => ({ id, title: `Update ${id}`, createdAt });

describe("buildTimeline", () => {
  it("orders start, updates and the due date, with the due date always last", () => {
    const e = buildTimeline({ status: "ACTIVE", startDate: "2026-09-01T00:00:00Z", dueDate: "2026-12-20T00:00:00Z" }, [upd("b", "2026-11-10T10:00:00Z"), upd("a", "2026-10-01T10:00:00Z")], NOW);
    expect(e.map((x) => x.key)).toEqual(["start", "a", "b", "due"]);
    expect(e.map((x) => x.done)).toEqual([true, true, true, false]);
  });
  it("marks an unfinished project past its due date, and a completed one as delivered", () => {
    const late = buildTimeline({ status: "ACTIVE", startDate: null, dueDate: "2026-11-01T00:00:00Z" }, [], NOW);
    expect(late[0]).toMatchObject({ title: "Due date", done: false, note: "Past the due date" });
    const done = buildTimeline({ status: "COMPLETED", startDate: null, dueDate: "2026-11-01T00:00:00Z" }, [], NOW);
    expect(done[0]).toMatchObject({ title: "Delivered", done: true });
    expect(done[0].note).toBeUndefined();
  });
  it("invents nothing when there are no dates and no updates", () => expect(buildTimeline({ status: "PLANNING", startDate: null, dueDate: null }, [], NOW)).toEqual([]));
  it("shows a future start as upcoming", () => expect(buildTimeline({ status: "PLANNING", startDate: "2027-01-05T00:00:00Z", dueDate: null }, [], NOW)[0].done).toBe(false));
});
