import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useMoveTask } from "./hooks";
import type { Task } from "@/types/domain";

const update = vi.fn();
vi.mock("@/lib/api/services", () => ({ taskApi: { update: (...a: unknown[]) => update(...a) }, commentApi: {} }));
const toastError = vi.fn();
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: (m: string) => toastError(m) } }));

const task = (o: Partial<Task>): Task => ({ id: "a", projectId: "p1", sprintId: null, parentTaskId: null, assigneeMembershipId: null, title: "T", description: null, status: "TODO", priority: "MEDIUM", startDate: null, dueDate: null, createdAt: "", ...o });
const KEY = ["organizations", "o1", "projects", "p1", "tasks", { limit: 100 }];
const setup = () => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  qc.setQueryData(KEY, { items: [task({ id: "a" }), task({ id: "b" })], meta: { total: 2 } });
  const wrapper = ({ children }: { children: React.ReactNode }) => <QueryClientProvider client={qc}>{children}</QueryClientProvider>;
  return { qc, ...renderHook(() => useMoveTask("o1", "p1"), { wrapper }) };
};
const statuses = (qc: QueryClient) => (qc.getQueryData(KEY) as { items: Task[] }).items.map((t) => t.status);

describe("useMoveTask", () => {
  beforeEach(() => { update.mockReset(); toastError.mockReset(); });

  it("moves the card in the cache before the server answers, then sends only the new status", async () => {
    let resolve!: (v: Task) => void;
    update.mockReturnValue(new Promise<Task>((r) => { resolve = r; }));
    const { qc, result } = setup();
    act(() => result.current.mutate({ id: "a", status: "DONE" }));
    await waitFor(() => expect(statuses(qc)).toEqual(["DONE", "TODO"]));
    expect(update).toHaveBeenCalledWith("o1", "p1", "a", { status: "DONE" });
    await act(async () => resolve(task({ id: "a", status: "DONE" })));
  });

  it("puts the card back and shows the reason when the server refuses", async () => {
    update.mockRejectedValue(new Error("nope"));
    const { qc, result } = setup();
    await act(async () => { result.current.mutate({ id: "a", status: "DONE" }); });
    await waitFor(() => expect(toastError).toHaveBeenCalled());
    expect(statuses(qc)).toEqual(["TODO", "TODO"]);
  });
});
