/** Shared motion tokens (docs/UI_REDESIGN_PLAN.md §4). Durations in seconds for `motion`; CSS twins live in globals.css. */
export const DURATION = { fast: 0.15, base: 0.25, slow: 0.5 } as const;
export const EASE = [0.22, 1, 0.36, 1] as const;
export const STAGGER = 0.06;
