import { describe, expect, it } from "vitest";
import type { Invoice } from "@/types/domain";
import { attention, becameOverdueToday, countOverdueInvoices, firstName, greetingFor, moneyMetrics, newThisWeek, niceMax, splitActor, statusBreakdown, sumTaskCounts, weeklyActivity } from "./dashboard-metrics";

const NOW = new Date("2026-12-03T12:00:00Z").getTime(); // a Thursday
const inv = (o: Partial<Invoice>): Invoice => ({ id: "i", number: "INV-1", status: "OPEN", clientId: "c", projectId: null, issueDate: "", dueDate: "2026-12-20T00:00:00.000Z", currency: "usd", subtotalCents: 0, taxCents: 0, discountCents: 0, totalCents: 10000, notes: null, sentAt: null, paidAt: null, voidedAt: null, pdfUrl: null, pdfGeneratedAt: null, createdAt: "", items: [], payments: [], ...o });

describe("greeting and attention line", () => {
  it("greets by the hour and uses the first name", () => {
    expect([greetingFor(8), greetingFor(14), greetingFor(21)]).toEqual(["Good morning", "Good afternoon", "Good evening"]);
    expect(firstName("  Alex Rahman ")).toBe("Alex");
    expect(firstName(undefined)).toBe("");
  });
  it("joins what needs attention and agrees the verb", () => {
    expect(attention(3, 1)).toEqual({ parts: [{ key: "tasks", text: "3 overdue tasks" }, { key: "invoices", text: "1 overdue invoice" }], verb: "need" });
    expect(attention(0, 1)).toMatchObject({ parts: [{ text: "1 overdue invoice" }], verb: "needs" });
    expect(attention(2, 0).verb).toBe("need");
    expect(attention(0, 0).parts).toEqual([]);
  });
});

describe("projects", () => {
  it("counts every status in a fixed order with rounded percentages", () => {
    const b = statusBreakdown([{ status: "ACTIVE" }, { status: "ACTIVE" }, { status: "PLANNING" }, { status: "CANCELLED" }] as never);
    expect(b.total).toBe(4);
    expect(b.items.map((i) => [i.status, i.count, i.pct])).toEqual([["ACTIVE", 2, 50], ["COMPLETED", 0, 0], ["ON_HOLD", 0, 0], ["PLANNING", 1, 25], ["CANCELLED", 1, 25]]);
  });
  it("counts projects created in the last 7 days", () => {
    expect(newThisWeek([{ createdAt: "2026-12-01T00:00:00Z" }, { createdAt: "2026-11-20T00:00:00Z" }], NOW)).toBe(1);
  });
  it("only sums task counts when every project reports them", () => {
    const c = (n: number) => ({ BACKLOG: n, TODO: n, IN_PROGRESS: n, IN_REVIEW: n, DONE: n });
    expect(sumTaskCounts([{ taskCounts: c(1) }, { taskCounts: c(2) }])?.DONE).toBe(3);
    expect(sumTaskCounts([{ taskCounts: c(1) }, {}])).toBeNull();
    expect(sumTaskCounts([])).toBeNull();
  });
  it("spots tasks that became overdue today (due yesterday), ignoring done ones", () => {
    expect(becameOverdueToday([{ status: "TODO", dueDate: "2026-12-02T00:00:00Z" }, { status: "DONE", dueDate: "2026-12-02T00:00:00Z" }, { status: "TODO", dueDate: "2026-11-20T00:00:00Z" }], NOW)).toBe(1);
  });
});

describe("invoices", () => {
  it("is overdue only when open and past its due day (due today is not overdue)", () => {
    expect(countOverdueInvoices([
      inv({ dueDate: "2026-12-02T00:00:00Z" }), inv({ dueDate: "2026-12-03T00:00:00Z" }),
      inv({ status: "PAID", dueDate: "2026-11-01T00:00:00Z" }), inv({ status: "DRAFT", dueDate: "2026-11-01T00:00:00Z" }),
    ], NOW)).toBe(1);
  });
  it("sums paid-this-month and outstanding in one currency, and builds six months", () => {
    const m = moneyMetrics([
      inv({ status: "PAID", totalCents: 480000, paidAt: "2026-12-02T10:00:00Z" }),
      inv({ status: "PAID", totalCents: 100000, paidAt: "2026-11-15T10:00:00Z" }),
      inv({ status: "OPEN", totalCents: 215000 }),
      inv({ status: "VOID", totalCents: 999999 }),
      inv({ currency: "eur", status: "OPEN", totalCents: 555 }),
    ], NOW)!;
    expect(m).toMatchObject({ currency: "usd", mixedCurrencies: true, paidThisMonthCents: 480000, outstandingCents: 215000 });
    expect(m.monthly).toHaveLength(6);
    expect(m.monthly.at(-1)).toEqual({ label: "Dec", cents: 480000 });
    expect(m.monthly.at(-2)).toEqual({ label: "Nov", cents: 100000 });
  });
  it("returns null with nothing to total", () => {
    expect(moneyMetrics([], NOW)).toBeNull();
  });
});

describe("weekly activity", () => {
  const at = (iso: string) => ({ createdAt: iso });
  it("buckets this week's events Mon to Sun and highlights the busiest day", () => {
    const w = weeklyActivity([at("2026-12-01T12:00:00Z"), at("2026-12-03T12:00:00Z"), at("2026-12-03T13:00:00Z"), at("2026-11-20T12:00:00Z")], NOW, 100);
    expect(w.days.map((d) => d.count)).toEqual([0, 1, 0, 2, 0, 0, 0]);
    expect(w).toMatchObject({ total: 3, busiest: 3, axisMax: 4, partial: false });
  });
  it("has no busiest day when the week is empty, and picks the first on a tie", () => {
    expect(weeklyActivity([], NOW, 100).busiest).toBe(-1);
    expect(weeklyActivity([at("2026-12-01T12:00:00Z"), at("2026-12-02T12:00:00Z")], NOW, 100).busiest).toBe(1);
  });
  it("flags a full page that still reaches into this week as partial", () => {
    expect(weeklyActivity([at("2026-12-01T12:00:00Z"), at("2026-12-02T12:00:00Z")], NOW, 2).partial).toBe(true);
    expect(weeklyActivity([at("2026-11-20T12:00:00Z"), at("2026-12-02T12:00:00Z")], NOW, 2).partial).toBe(false);
  });
  it("picks an axis whose half-way line is a whole number", () => {
    expect([2, 4, 7, 9, 11, 31].map(niceMax)).toEqual([4, 4, 8, 10, 20, 40]);
  });
});

describe("splitActor", () => {
  it("bolds the actor only when the summary starts with the name", () => {
    expect(splitActor("Maya completed Landing QA", "Maya")).toEqual({ actor: "Maya", rest: " completed Landing QA" });
    expect(splitActor("Sprint 4 started", "Maya")).toEqual({ actor: "", rest: "Sprint 4 started" });
    expect(splitActor("Sprint 4 started", undefined).actor).toBe("");
  });
});
