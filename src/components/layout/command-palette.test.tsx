import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { stubObservers } from "@/test/dom-stubs";

const push = vi.fn();
const setTheme = vi.fn();
let role: "OWNER" | "TEAM_MEMBER" = "OWNER";
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("@/lib/theme/use-theme", () => ({ useTheme: () => ({ theme: "system", setTheme }) }));
vi.mock("@/stores/auth-store", () => ({ useAuthStore: (sel: (s: { status: string }) => unknown) => sel({ status: "authenticated" }) }));
vi.mock("@/features/organizations/hooks", () => ({ useOrgMembership: () => ({ role, permissions: undefined, membershipId: "m1", isLoading: false }) }));
const projectList = vi.fn();
const clientList = vi.fn();
vi.mock("@/lib/api/services", () => ({ projectApi: { list: (...a: unknown[]) => projectList(...a) }, clientApi: { list: (...a: unknown[]) => clientList(...a) } }));

import { CommandPalette, SearchTrigger, useCommandPaletteShortcut } from "./command-palette";

function renderPalette(open = true, onOpenChange = vi.fn()) {
  render(<QueryClientProvider client={new QueryClient()}><CommandPalette organizationId="o1" open={open} onOpenChange={onOpenChange} /></QueryClientProvider>);
  return onOpenChange;
}

beforeEach(() => {
  stubObservers();
  push.mockReset(); setTheme.mockReset(); projectList.mockReset(); clientList.mockReset();
  role = "OWNER";
  projectList.mockResolvedValue({ items: [{ id: "p1", name: "Website Redesign" }], meta: { total: 1 } });
  clientList.mockResolvedValue({ items: [{ id: "c1", name: "Acme Corp" }], meta: { total: 1 } });
});

describe("CommandPalette", () => {
  it("lists pages, projects and clients and navigates to the chosen one", async () => {
    const onOpenChange = renderPalette();
    expect(await screen.findByText("Website Redesign")).toBeInTheDocument();
    expect(screen.getByText("Acme Corp")).toBeInTheDocument();
    await userEvent.click(screen.getByText("Website Redesign"));
    expect(push).toHaveBeenCalledWith("/organizations/o1/projects/p1");
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
  it("filters as you type", async () => {
    renderPalette();
    await screen.findByText("Acme Corp");
    await userEvent.type(screen.getByPlaceholderText(/Search pages/), "acme");
    await waitFor(() => expect(screen.queryByText("Website Redesign")).not.toBeInTheDocument());
    expect(screen.getByText("Acme Corp")).toBeInTheDocument();
  });
  it("switches theme", async () => {
    renderPalette();
    await userEvent.click(await screen.findByText("Dark theme"));
    expect(setTheme).toHaveBeenCalledWith("dark");
  });
  it("hides pages the caller cannot use", async () => {
    role = "TEAM_MEMBER";
    renderPalette();
    await screen.findByText("Website Redesign");
    expect(screen.queryByText("Invoices")).not.toBeInTheDocument();
  });
  it("fetches nothing while closed", () => {
    renderPalette(false);
    expect(projectList).not.toHaveBeenCalled();
    expect(clientList).not.toHaveBeenCalled();
  });
});

describe("shortcut and trigger", () => {
  function Host({ toggle }: { toggle: () => void }) { useCommandPaletteShortcut(toggle); return null; }
  it("⌘K and Ctrl+K toggle, other keys do not", () => {
    const toggle = vi.fn();
    render(<Host toggle={toggle} />);
    fireEvent.keyDown(window, { key: "k", metaKey: true });
    fireEvent.keyDown(window, { key: "K", ctrlKey: true });
    fireEvent.keyDown(window, { key: "k" });
    expect(toggle).toHaveBeenCalledTimes(2);
  });
  it("the trigger opens the palette", async () => {
    const open = vi.fn();
    render(<SearchTrigger onOpen={open} />);
    await userEvent.click(screen.getAllByRole("button")[0]);
    expect(open).toHaveBeenCalled();
  });
});
