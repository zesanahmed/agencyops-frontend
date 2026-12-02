"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { subscribeTheme, writeTheme } from "@/lib/theme/theme-store";

const isDark = () => document.documentElement.classList.contains("dark");

/**
 * Pill switch for light / dark. It starts on whatever the page resolved to (the saved choice, otherwise the
 * OS setting) and a click picks the other one explicitly. The knob and icons follow the `dark` class in CSS,
 * so there is no flash before hydration; only `aria-checked` waits for the client.
 */
export function ThemeSwitch() {
  const dark = useSyncExternalStore(subscribeTheme, isDark, () => false);
  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Dark mode"
      onClick={() => writeTheme(dark ? "light" : "dark")}
      className="group inline-flex h-8 items-center rounded-full px-1"
    >
      <span
        aria-hidden
        className="relative h-6 w-12 rounded-full border border-border-strong bg-border-strong transition-colors duration-250 dark:bg-surface-muted"
      >
        <Sun className="absolute right-1.5 top-1/2 size-3 -translate-y-1/2 text-foreground transition-opacity duration-250 dark:opacity-0" />

        <Moon className="absolute left-1.5 top-1/2 size-3 -translate-y-1/2 text-foreground opacity-0 transition-opacity duration-250 dark:opacity-100" />

        <span className="absolute left-0.5 top-1/2 size-4 -translate-y-1/2 rounded-full bg-surface shadow-(--shadow-card) transition-transform duration-250 ease-(--ease-brand) group-active:scale-95 dark:translate-x-6 dark:bg-foreground" />
      </span>
    </button>
  );
}
