"use client";

import { useEffect, useState } from "react";

/** Current time, refreshed every minute so "overdue", "x min ago" and the greeting stay right on a page left open. */
export function useNow(everyMs = 60_000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), everyMs);
    return () => clearInterval(id);
  }, [everyMs]);
  return now;
}
