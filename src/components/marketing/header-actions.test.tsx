import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { SESSION_HINT_SCRIPT } from "@/lib/auth/session-flag";
import { HeaderActions } from "./header-actions";

let status: "unknown" | "authenticated" | "anonymous" | "unavailable" = "unknown";
let pathname = "/";
vi.mock("@/features/auth/auth-provider", () => ({ useAuth: () => ({ status, user: { name: "Zesan Ahmed", email: "z@example.com" }, logout: vi.fn(), logoutAll: vi.fn() }) }));
vi.mock("next/navigation", () => ({ usePathname: () => pathname }));

const root = document.documentElement;
beforeEach(() => {
  status = "unknown";
  pathname = "/";
  root.removeAttribute("data-session");
  document.cookie = "ao_session=; Max-Age=0; Path=/";
});
afterEach(() => vi.restoreAllMocks());

describe("navbar auth buttons", () => {
  it("renders the sign-in buttons in the markup before the session is known (no waiting for the restore)", () => {
    const { container } = render(<HeaderActions />);
    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/login");
    expect(screen.getByRole("link", { name: "Get started" })).toHaveAttribute("href", "/register");
    // Both variants exist while pending; CSS picks one from the <html data-session> hint.
    expect(screen.getByRole("link", { name: "Open workspace" })).toBeInTheDocument();
    expect(container.querySelector("[data-auth-pending]")).not.toBeNull();
  });

  it("keeps only the sign-in buttons for an anonymous visitor", () => {
    status = "anonymous";
    const { container } = render(<HeaderActions />);
    expect(screen.getByRole("link", { name: "Get started" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Open workspace" })).not.toBeInTheDocument();
    expect(container.querySelector("[data-auth-pending]")).toBeNull();
  });

  it.each(["authenticated", "unavailable"] as const)("keeps only Open workspace and the account menu when the status is %s", (s) => {
    status = s;
    render(<HeaderActions />);
    expect(screen.getByRole("link", { name: "Open workspace" })).toHaveAttribute("href", "/organizations");
    expect(screen.getByRole("button", { name: "Account menu" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Get started" })).not.toBeInTheDocument();
  });

  it("on /organizations the shortcut to itself is dropped but the account menu stays", () => {
    status = "authenticated";
    pathname = "/organizations";
    render(<HeaderActions />);
    expect(screen.queryByRole("link", { name: "Open workspace" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Account menu" })).toBeInTheDocument();
  });

  it("while the session is unknown there is no account menu yet, only a same-size placeholder", () => {
    status = "unknown";
    render(<HeaderActions />);
    expect(screen.queryByRole("button", { name: "Account menu" })).not.toBeInTheDocument();
  });
});

describe("session hint head script", () => {
  const run = () => new Function(SESSION_HINT_SCRIPT)();

  it("marks <html> when the hint cookie is present", () => {
    document.cookie = "ao_session=1; Path=/";
    run();
    expect(root).toHaveAttribute("data-session");
  });

  it("leaves <html> alone without the cookie or with another cookie", () => {
    document.cookie = "other=1; Path=/";
    run();
    expect(root).not.toHaveAttribute("data-session");
  });
});
