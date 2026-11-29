"use client";

import { useCallback, useSyncExternalStore } from "react";
import { readTheme, subscribeTheme, writeTheme, type Theme } from "./theme-store";

/** Current theme preference ("system" until the user picks one) plus a setter. */
export function useTheme(): { theme: Theme; setTheme: (theme: Theme) => void } {
  const theme = useSyncExternalStore(subscribeTheme, readTheme, () => "system" as Theme);
  const setTheme = useCallback((next: Theme) => writeTheme(next), []);
  return { theme, setTheme };
}
