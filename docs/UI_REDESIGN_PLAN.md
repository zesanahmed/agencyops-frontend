# AgencyOps — UI Redesign Plan (source of truth)

Scope: **frontend only** (`agencyops-frontend`). Backend is not touched.
Branch: `feat/ui-redesign`. One commit per phase (`feat:`/`refactor:`/`test:`/`docs:`).
Design preview (light + dark): https://claude.ai/artifact/PiZgteXXbA6Lv3z4HRUXdB

## 0. Goal
The current UI looks generic. Redesign it so it impresses recruiters: premium motion, modern effects,
advanced components, data visualization, premium UX, strong typography. Light AND dark mode, both polished.

## 1. Hard rules
1. Show only **real AgencyOps features**. No time tracking, Gantt, resource planning, AI assistant, fake customer logos, fake testimonials, fake "10,000 teams".
2. Reference sites (awork, Productive, Wrike, Flowspace, Droitdash, Lector) are **style inspiration only**. Copy no content.
3. Landing/mockup data is sample data and must be clearly sample.
4. No hard-coded hex colors in components. Semantic tokens only.
5. Animate only `transform` and `opacity`. Respect `prefers-reduced-motion`. No scroll-jacking.
6. Keep all existing tests green (644 tests + axe suite). Update `marketing-content` tests only when landing content changes.
7. No backend changes. If a UI needs data the API does not give, skip that widget (e.g. sprint burndown) and report it.
8. Server Components stay server; animation lives in small client islands. Heavy mockups are code-split / lazy-loaded.
9. One phase per task. Do not start the next phase without being asked.

## 2. Palette — "Violet Aurora" (proposed hex; verify contrast in P0)
| Token | Light | Dark |
|---|---|---|
| background | #FAF8FF | #0E0D1F |
| surface / elevated | #FFFFFF / #F4F1FF | #17162B / #1F1E38 |
| text / muted | #1B1740 / #625F88 | #ECEBFA / #A3A1C6 |
| border | #E6E2F7 | #2A2947 |
| primary (indigo-violet) | #5B4BF5 | #8B7DFF |
| on-primary | #FFFFFF | #0E0D1F |
| primary-soft | #E9E6FF | #26224F |
| success (teal) | #0F9F8A (text #0B7F70) | #2DD4BF |
| warning / danger | #F5A524 / #E5484D (text #C4313C) | #F5B94A / #FB7185 |
| aurora gradient | #E9E4FF → #FFE3F1 | #2A1B6B → #5B1F6B |
| sidebar | #241F5C | #130F33 (+ light border) |

Status colors (charts/pills): PLANNING=warning, ACTIVE=primary, ON_HOLD=slate #8A88B0, COMPLETED=success, CANCELLED=danger.
Never encode meaning by color alone (always a label).

### Dark mode rules
- Layered surfaces (bg → surface → elevated), never pure black, never plain inversion.
- Light uses shadows; dark uses 1px border + subtle glow.
- Chart colors are separate tokens per theme.
- Accents are lighter in dark so text passes WCAG AA (4.5:1; 3:1 for large text).
- Theme toggle: system preference + manual, no flash on load (FOUC).
- Axe tests and a contrast script must pass in both themes.

## 3. Typography
Headings: **Plus Jakarta Sans** (600/700/800, tight tracking). Body: **Geist**. Mono: **Geist Mono** (IDs, invoice numbers).
Fluid scale with `clamp` (hero ≈ `clamp(2.5rem, 6vw, 5rem)`). Money/numbers use `tabular-nums`.
Headlines may highlight one word with gradient/underline draw-in.

## 4. Motion system
Durations 150 / 250 / 500 ms, one shared easing curve, 60 ms stagger. Scroll-reveal runs once.
Primitives: `Reveal`, `Stagger`, `CountUp`, `Marquee`, `SpotlightCard`, `ScrollProgress`, `PageTransition`.
Dependencies to install: `motion`, `cmdk`, `@dnd-kit/core`, `@dnd-kit/sortable`. Nothing else unless justified.

## 5. Landing page (12 sections)
1. Hero — word-reveal headline, floating pill navbar (Product mega-menu), live product mockup (tilt/parallax), floating chips
2. Tech marquee — Next.js, Prisma, Stripe, BullMQ… (no fake customer logos)
3. Problem → Solution — eyebrow badge; scattered cards snap into one structure on scroll
4. Bento feature grid — roles, projects, sprints, comments/mentions, notifications, activity; spotlight hover
5. Task board demo — kanban mockup, cards move between columns on their own
6. Role-based views — Owner / Manager / Team Member tabs, mockup cross-fade
7. Client portal — progress ring count-up, milestone timeline, separate-boundary explanation
8. Billing & payments — invoice card turns "Paid ✓", Stripe webhook-verified note
9. Analytics — donut, bar, sparkline animate on scroll-in
10. Security & multi-tenancy — tenant isolation diagram, sessions/tokens
11. How it works — 4-step sticky timeline with growing progress line
12. Pricing (Free/Pro) + FAQ accordion + dark CTA band + footer

## 6. App (after login)
- **Shell:** dark indigo collapsible sidebar, top bar (search, bell, theme toggle, org switcher), ⌘K command palette, breadcrumbs, page transitions.
- **Owner/Manager dashboard:** "Good morning, {name}" aurora greeting card, KPI cards (count-up + sparkline + trend chip), project status donut (real 5 statuses), weekly activity bar, upcoming due list, activity timeline, billing chart, team workload.
- **Projects/Tasks:** drag-drop kanban, task detail sheet, status pills, hover cards.
- **Team Member "My Work":** today's focus, due soon, own board.
- **Client portal:** progress ring, milestone timeline, invoice status; slightly softer theme.
- **Premium UX:** skeleton → fade-in, optimistic updates, keyboard shortcuts, onboarding checklist, illustrated empty states.

## 7. Phases
| Phase | Scope | Done when |
|---|---|---|
| P0 Foundation | tokens (light/dark), fonts, deps, theme toggle, motion primitives, new UI primitives (tooltip, popover, select, sheet, accordion, command), contrast script | build/tests green, both themes render, no hard-coded hex |
| P1 Landing | 12 sections, navbar, footer; update marketing tests | all sections animate, reduced-motion OK, axe OK in both themes |
| P2 App shell | sidebar, top bar, ⌘K, breadcrumbs, page transition | all existing routes still work |
| P3 Owner/Manager dashboard | KPIs, charts, timeline, upcoming | uses real API data |
| P4 Projects/Tasks | kanban (dnd-kit), task sheet, pills | drag-drop persists via existing API |
| P5 Team Member + Client Portal | My Work, portal views | role/permission behavior unchanged |
| P6 Polish | Lighthouse (landing desktop ≥ 90, mobile ≥ 80), axe both themes, README screenshots/GIF | 644+ tests green |

## 8. Per-phase report (from Project Instructions §22)
Implemented / Files Changed / Dependencies / Verification (only what was actually run) / Notes.
After each phase, update `docs/UI_REDESIGN_PROGRESS.md`.
