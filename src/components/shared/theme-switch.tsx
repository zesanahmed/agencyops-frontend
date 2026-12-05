"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { subscribeTheme, writeTheme } from "@/lib/theme/theme-store";

const isDark = () => document.documentElement.classList.contains("dark");

export function ThemeSwitch() {
  const dark = useSyncExternalStore(subscribeTheme, isDark, () => false);
  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Dark mode"
      onClick={() => writeTheme(dark ? "light" : "dark")}
      className="group inline-flex h-7 items-center rounded-full px-0.5"
    >
      <span
        aria-hidden
        className="relative h-5 w-10 rounded-full border border-border-strong bg-border-strong transition-colors duration-250 dark:bg-surface-muted"
      >
        <Sun className="absolute right-1 top-1/2 size-2.5 -translate-y-1/2 text-foreground transition-opacity duration-250 dark:opacity-0" />

        <Moon className="absolute left-1 top-1/2 size-2.5 -translate-y-1/2 text-foreground opacity-0 transition-opacity duration-250 dark:opacity-100" />

        <span className="absolute left-0.5 top-1/2 size-3.5 -translate-y-1/2 rounded-full bg-surface shadow-(--shadow-card) transition-transform duration-250 ease-(--ease-brand) group-active:scale-95 dark:translate-x-5 dark:bg-foreground" />
      </span>
    </button>
  );
}
