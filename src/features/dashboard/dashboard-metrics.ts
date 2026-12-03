import { dueSchedule, taskSchedule } from "@/features/projects/project-metrics";
import { TASK_STATUSES, type Activity, type Invoice, type Project, type ProjectStatus, type Task, type TaskStatus } from "@/types/domain";
import { summarizeInvoices } from "./invoice-summary";

const DAY = 86_400_000;

export function greetingFor(hour: number): string {
  return hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
}

export const firstName = (name: string | undefined | null): string => name?.trim().split(/\s+/)[0] ?? "";

// ---- Attention line (banner) ----
export interface AttentionPart { key: "tasks" | "invoices"; text: string }
export function attention(overdueTasks: number, overdueInvoices: number): { parts: AttentionPart[]; verb: "need" | "needs" } {
  const parts: AttentionPart[] = [];
  if (overdueTasks > 0) parts.push({ key: "tasks", text: `${overdueTasks} overdue ${overdueTasks === 1 ? "task" : "tasks"}` });
  if (overdueInvoices > 0) parts.push({ key: "invoices", text: `${overdueInvoices} overdue ${overdueInvoices === 1 ? "invoice" : "invoices"}` });
  const single = parts.length === 1 && (parts[0].key === "tasks" ? overdueTasks : overdueInvoices) === 1;
  return { parts, verb: single ? "needs" : "need" };
}

// ---- Projects ----
export const DONUT_ORDER: ProjectStatus[] = ["ACTIVE", "COMPLETED", "ON_HOLD", "PLANNING", "CANCELLED"];

export function statusBreakdown(projects: Pick<Project, "status">[]) {
  const total = projects.length;
  const items = DONUT_ORDER.map((status) => {
    const count = projects.filter((p) => p.status === status).length;
    return { status, count, pct: total ? Math.round((count / total) * 100) : 0 };
  });
  return { total, items };
}

export const newThisWeek = (projects: Pick<Project, "createdAt">[], now: number): number =>
  projects.filter((p) => { const t = new Date(p.createdAt).getTime(); return t <= now && now - t < 7 * DAY; }).length;

/** Sum of the backend's per-project task counts; null unless every project reports them (never mixes partial data). */
export function sumTaskCounts(projects: Pick<Project, "taskCounts">[]): Record<TaskStatus, number> | null {
  if (!projects.length || projects.some((p) => !p.taskCounts)) return null;
  const out = Object.fromEntries(TASK_STATUSES.map((s) => [s, 0])) as Record<TaskStatus, number>;
  for (const p of projects) for (const s of TASK_STATUSES) out[s] += p.taskCounts?.[s] ?? 0;
  return out;
}

// ---- Tasks ----
export const overdueTasks = (tasks: Pick<Task, "status" | "dueDate">[], now: number) => tasks.filter((t) => taskSchedule(t, now).state === "overdue");
/** Open tasks whose due day was yesterday, i.e. that turned overdue today. */
export const becameOverdueToday = (tasks: Pick<Task, "status" | "dueDate">[], now: number): number => tasks.filter((t) => taskSchedule(t, now).daysLeft === -1).length;
export const dueSoonTasks = <T extends Pick<Task, "status" | "dueDate">>(tasks: T[], now: number): T[] =>
  tasks.filter((t) => { const s = taskSchedule(t, now); return s.state === "due-soon"; }).sort((a, b) => (a.dueDate ?? "").localeCompare(b.dueDate ?? ""));

// ---- Invoices ----
export const isInvoiceOverdue = (i: Pick<Invoice, "status" | "dueDate">, now: number): boolean => dueSchedule(i.dueDate, i.status !== "OPEN", now).state === "overdue";
export const countOverdueInvoices = (invoices: Pick<Invoice, "status" | "dueDate">[], now: number): number => invoices.filter((i) => isInvoiceOverdue(i, now)).length;

export interface MoneyMetrics {
  currency: string;
  mixedCurrencies: boolean;
  paidThisMonthCents: number;
  outstandingCents: number;
  /** Paid totals for the last 6 calendar months, oldest first. */
  monthly: { label: string; cents: number }[];
}

const monthKey = (d: Date) => d.getFullYear() * 12 + d.getMonth();

/** One currency only (the most common): amounts in different currencies are never added. Void invoices are ignored. */
export function moneyMetrics(invoices: Invoice[], now: number): MoneyMetrics | null {
  const s = summarizeInvoices(invoices);
  if (!s) return null;
  const mine = invoices.filter((i) => i.currency === s.currency && i.status !== "VOID");
  const nowD = new Date(now);
  const months = Array.from({ length: 6 }, (_, k) => {
    const d = new Date(nowD.getFullYear(), nowD.getMonth() - (5 - k), 1);
    return { key: monthKey(d), label: d.toLocaleString("en", { month: "short" }), cents: 0 };
  });
  for (const i of mine) {
    if (i.status !== "PAID" || !i.paidAt) continue;
    const t = new Date(i.paidAt);
    if (Number.isNaN(t.getTime())) continue;
    const m = months.find((x) => x.key === monthKey(t));
    if (m) m.cents += i.totalCents;
  }
  return {
    currency: s.currency,
    mixedCurrencies: s.mixedCurrencies,
    paidThisMonthCents: months[5].cents,
    outstandingCents: s.awaitingCents,
    monthly: months.map(({ label, cents }) => ({ label, cents })),
  };
}

// ---- Weekly activity ----
export function startOfWeek(now: number): number {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d.getTime();
}

export const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

/** Axis top so that 0 / half / top gridlines are whole numbers. */
export function niceMax(max: number): number {
  if (max <= 4) return 4;
  if (max <= 10) return Math.ceil(max / 2) * 2;
  return Math.ceil(max / 10) * 10;
}

export interface WeeklyActivity {
  days: { label: string; count: number }[];
  total: number;
  /** Index of the busiest day (first one on a tie); -1 when nothing happened. */
  busiest: number;
  axisMax: number;
  /** The fetched page was full and reached back into this week, so older events of the week may be missing. */
  partial: boolean;
}

export function weeklyActivity(items: Pick<Activity, "createdAt">[], now: number, fetchLimit: number): WeeklyActivity {
  const start = startOfWeek(now);
  const counts = new Array<number>(7).fill(0);
  let oldest = Infinity;
  for (const a of items) {
    const t = new Date(a.createdAt).getTime();
    if (Number.isNaN(t)) continue;
    oldest = Math.min(oldest, t);
    if (t >= start && t < start + 8 * DAY) counts[(new Date(t).getDay() + 6) % 7]++;
  }
  const max = Math.max(...counts);
  return {
    days: WEEKDAYS.map((label, i) => ({ label, count: counts[i] })),
    total: counts.reduce((a, b) => a + b, 0),
    busiest: max > 0 ? counts.indexOf(max) : -1,
    axisMax: niceMax(max),
    partial: items.length >= fetchLimit && oldest >= start,
  };
}

/** Splits "Maya completed Landing QA" into the actor (rendered bold) and the rest, when the summary starts with the actor's name. */
export function splitActor(summary: string, actorName: string | undefined): { actor: string; rest: string } {
  if (actorName && summary.startsWith(actorName)) return { actor: actorName, rest: summary.slice(actorName.length) };
  return { actor: "", rest: summary };
}
