import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { stubMatchMedia } from "@/test/dom-stubs";
import { THEME_STORAGE_KEY, writeTheme } from "@/lib/theme/theme-store";
import { a11yViolations } from "@/test/axe";
import { ThemeSwitch } from "./theme-switch";

const root = document.documentElement;

beforeEach(() => {
  localStorage.clear();
  root.className = "";
});
afterEach(() => vi.unstubAllGlobals());

describe("ThemeSwitch", () => {
  it("starts on the theme the page resolved to and is an accessible switch", async () => {
    stubMatchMedia((q) => q.includes("prefers-color-scheme: dark"));
    act(() => writeTheme("system")); // applies the OS preference, as the no-flash script does on load
    const { container } = render(<ThemeSwitch />);
    expect(screen.getByRole("switch", { name: "Dark mode" })).toBeChecked();
    expect(await a11yViolations(container)).toEqual([]);
  });

  it("a click picks the other theme explicitly, persists it and flips back", async () => {
    stubMatchMedia(() => false);
    const user = userEvent.setup();
    render(<ThemeSwitch />);
    const sw = screen.getByRole("switch", { name: "Dark mode" });
    expect(sw).not.toBeChecked();
    await user.click(sw);
    expect(sw).toBeChecked();
    expect(root.classList.contains("dark")).toBe(true);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    await user.click(sw);
    expect(sw).not.toBeChecked();
    expect(root.classList.contains("dark")).toBe(false);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
  });

  it("can be flipped with the keyboard", async () => {
    stubMatchMedia(() => false);
    const user = userEvent.setup();
    render(<ThemeSwitch />);
    await user.tab();
    await user.keyboard(" ");
    expect(root.classList.contains("dark")).toBe(true);
  });
});
