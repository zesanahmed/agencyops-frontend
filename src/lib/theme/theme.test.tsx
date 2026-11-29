import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { stubMatchMedia } from "@/test/dom-stubs";
import { applyTheme, readTheme, resolveTheme, THEME_INIT_SCRIPT, THEME_STORAGE_KEY, writeTheme } from "./theme-store";
import { ThemeToggle } from "@/components/shared/theme-toggle";

const root = document.documentElement;

beforeEach(() => {
  localStorage.clear();
  root.className = "";
  root.style.colorScheme = "";
  stubMatchMedia((q) => q.includes("dark") && false);
});
afterEach(() => vi.unstubAllGlobals());

describe("theme store", () => {
  it("defaults to system and resolves it from the OS preference", () => {
    expect(readTheme()).toBe("system");
    expect(resolveTheme("system")).toBe("light");
    stubMatchMedia((q) => q.includes("prefers-color-scheme: dark"));
    expect(resolveTheme("system")).toBe("dark");
  });

  it("applies and persists an explicit choice, and clears storage for system", () => {
    writeTheme("dark");
    expect(root.classList.contains("dark")).toBe(true);
    expect(root.style.colorScheme).toBe("dark");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    expect(readTheme()).toBe("dark");

    writeTheme("system");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
    expect(root.classList.contains("dark")).toBe(false);
  });

  it("ignores junk in storage", () => {
    localStorage.setItem(THEME_STORAGE_KEY, "purple");
    expect(readTheme()).toBe("system");
  });

  it("the pre-paint init script applies the stored theme before React hydrates", () => {
    localStorage.setItem(THEME_STORAGE_KEY, "dark");
    new Function(THEME_INIT_SCRIPT)();
    expect(root.classList.contains("dark")).toBe(true);
    localStorage.setItem(THEME_STORAGE_KEY, "light");
    new Function(THEME_INIT_SCRIPT)();
    expect(root.classList.contains("dark")).toBe(false);
  });

  it("applyTheme follows the OS when the choice is system", () => {
    stubMatchMedia((q) => q.includes("prefers-color-scheme: dark"));
    applyTheme("system");
    expect(root.classList.contains("dark")).toBe(true);
  });
});

describe("ThemeToggle", () => {
  it("switches theme from the menu", async () => {
    const user = userEvent.setup();
    render(<ThemeToggle />);
    await user.click(screen.getByRole("button", { name: /change theme/i }));
    await user.click(await screen.findByRole("menuitem", { name: /dark/i }));
    expect(root.classList.contains("dark")).toBe(true);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
  });
});
