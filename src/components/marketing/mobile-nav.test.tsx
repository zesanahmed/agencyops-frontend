import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MobileNav } from "./mobile-nav";

let status: "unknown" | "authenticated" | "anonymous" | "unavailable" = "anonymous";
vi.mock("@/features/auth/auth-provider", () => ({ useAuth: () => ({ status }) }));

beforeEach(() => { status = "anonymous"; });

describe("mobile navigation sheet", () => {
  it("offers Get started and Sign in to an anonymous visitor", async () => {
    render(<MobileNav />);
    await userEvent.click(screen.getByRole("button", { name: "Open menu" }));
    expect(screen.getByRole("link", { name: "Get started" })).toHaveAttribute("href", "/register");
    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/login");
    expect(screen.queryByRole("link", { name: "Open workspace" })).not.toBeInTheDocument();
  });

  it("offers Open workspace instead to a signed-in visitor", async () => {
    status = "authenticated";
    render(<MobileNav />);
    await userEvent.click(screen.getByRole("button", { name: "Open menu" }));
    expect(screen.getByRole("link", { name: "Open workspace" })).toHaveAttribute("href", "/organizations");
    expect(screen.queryByRole("link", { name: "Sign in" })).not.toBeInTheDocument();
  });
});
