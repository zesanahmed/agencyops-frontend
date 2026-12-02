# AgencyOps — UI Redesign Plan (source of truth) — v2

Scope: **frontend only** (`agencyops-frontend`). Backend is not touched.
Branch: `feat/ui-redesign`. One commit per phase (`feat:`/`refactor:`/`test:`/`docs:`).
Design preview v1 (superseded, kept for history): https://claude.ai/artifact/PiZgteXXbA6Lv3z4HRUXdB
Design references: `docs/design-reference/` (see §9). Reference images are **layout/polish references only**; their names and numbers are sample data.

v2 changes (after reviewing P0 on localhost + an independent design review): neutral sidebar (no saturated purple), calmer dark mode,
"color = signal" rule, status badges with icons, labelled charts, display font (Playfair Display). The greeting gradient banner is **kept** on purpose.

## 0. Goal
The current UI looks generic. Redesign it so it impresses recruiters: premium motion, modern effects,
advanced components, data visualization, premium UX, strong typography. Light AND dark mode, both polished.

## 1. Hard rules
1. Show only **real AgencyOps features**. No time tracking, Gantt, resource planning, AI assistant, fake customer logos, fake testimonials, fake "10,000 teams".
2. Reference sites (awork, Productive, Wrike, Flowspace, Droitdash, Lector, Brightline mock) are **style inspiration only**. Copy no content.
3. Landing/mockup data is sample data and must be clearly sample.
4. No hard-coded hex colors in components. Semantic tokens only.
5. Animate only `transform` and `opacity`. Respect `prefers-reduced-motion`. No scroll-jacking. Exception (P1): SVG stroke draw-in on charts (progress ring, sparkline) is allowed: paint-only, tiny areas. Never animate layout properties (width, height, margin, top, left).
6. Keep all existing tests green (662 tests + axe suite). Update `marketing-content` tests only when landing content changes.
7. No backend changes. If a UI needs data the API does not give, skip that widget (e.g. sprint burndown) and report it. (Backend work, if ever needed, is a separate approved task.)
8. Server Components stay server; animation lives in small client islands. Heavy mockups are code-split / lazy-loaded.
9. One phase per task. Do not start the next phase without being asked.
10. **Color is signal, not decoration.** One accent (primary). Success/warning/danger appear only for status and trends. No rainbow charts.
11. **Gradient is rare.** In the app: only the greeting banner at the top of each role dashboard. Never on sidebar, KPI cards, tables or buttons. Landing page only (decided in P1.1): hero glow, final CTA panel, soft aurora glows behind showcase visuals, and gradient hairline borders on feature cards.
12. **Never color alone.** Every status badge = color + icon + text. Every chart has value labels and gridlines; any status that depends on color also gets a pattern or label.

## 2. Palette — "Violet Aurora" v2 (contrast pre-checked; `npm run check:tokens` is the gate)
| Token | Light | Dark |
|---|---|---|
| background | #F7F6FB | #0B0B12 |
| surface / elevated | #FFFFFF / #F1F0F8 | #13131D / #1B1B28 |
| text / muted | #16142E / #5E5C7E | #ECECF4 / #A5A5BC |
| border / border-strong | #E4E2F0 / #CBC8DE | #272736 / #3A3A4F |
| primary (indigo) | #4F46E5 | #918AFF |
| primary-hover | #4338CA | #A9A3FF |
| on-primary | #FFFFFF | #0B0B12 |
| primary-soft | #EDEBFF | #23214A |
| sidebar (+1px right border) | #FAF9FD | #0F0F17 |
| sidebar nav text | #55536F | #A5A5BC |
| success text / soft | #0A7466 / #E1F5F1 | #34D3B8 / #0F3733 |
| warning text / soft | #8F5400 / #FFF1D6 | #F5B94A / #3A2D0F |
| danger text / soft | #C4313C / #FDE8EA | #FB7185 / #3E1A25 |
| greeting gradient | #E9E4FF → #FFE3F1 | #1F1B45 → #3A2050 |
| chart bar (inactive) | #8F8BC4 | #5E5AA8 |

Status mapping (charts, dots, pills — same everywhere):
ACTIVE = primary · COMPLETED = ink (#16142E / #E4E4F0) · ON_HOLD = slate (#7B7A99 / #8E8EA8) · PLANNING = hatched slate (diagonal stripes) · CANCELLED = danger (#E5484D / #FB7185).
Green/amber/red are reserved for money and urgency signals (Paid, trends up, Overdue, due soon).

### Dark mode rules
- Three layers: background → surface → elevated, separated by 1px borders. Near-neutral, only a faint violet tint. Never pure black, never plain inversion.
- Sidebar is its own layer (theme-following, not a colored block): light = off-white + border, dark = slightly different layer + border.
- Light uses soft shadows; dark uses 1px border + subtle glow.
- Chart colors are separate tokens per theme; inactive chart bars use `--chart-bar` (≥ 3:1 on surface).
- Accents are lighter in dark so text passes WCAG AA (4.5:1; 3:1 for large text and graphics).
- Theme toggle: system preference + manual, no flash on load (already built in P0).
- Axe tests and the contrast script must pass in both themes.

## 3. Typography
- UI/body: **Geist**. Display: **Playfair Display** (serif; h1/h2 page and section headings, dashboard greeting, landing hero, KPI numbers). Mono: **Geist Mono** (IDs, invoice numbers). h3 and smaller headings stay in Geist (dense UI reads better in sans).
- Playfair's default numerals are old-style: always use lining figures (`lining-nums`; set globally on h1/h2 and in `CountUp`).
- Playfair has **no tabular figures** (verified in P0.1): money columns, tables and any centered/counting number (progress rings) use Geist + `tabular-nums`, right-aligned. Left-aligned KPI count-ups may stay in Playfair.
- Keep Playfair at ≥ 24px or weight ≥ 600 (its thin strokes get weak at small sizes, especially in dark mode).
- Letter-spacing only on large display sizes (hero ≈ -0.02em, display ≈ -0.015em, title ≈ -0.01em); no global heading tracking.
- Fluid scale with `clamp` (hero ≈ `clamp(2.5rem, 6vw, 5rem)`). Headlines may highlight one word with gradient/underline draw-in.

## 4. Motion system
Durations 150 / 250 / 500 ms, one shared easing curve, 60 ms stagger. Scroll-reveal runs once.
Primitives (built in P0): `Reveal`, `Stagger`, `CountUp`, `Marquee`, `SpotlightCard`, `ScrollProgress`, `PageTransition`.
Dependencies installed: `motion`, `cmdk`, `@dnd-kit/core`, `@dnd-kit/sortable`, heading font package, `simple-icons` (landing tech icons, added in P1.1 at the user's request). Nothing else unless justified.
Scroll-in reveals are CSS-only (`.reveal`, `.reveal-stagger`, `.rise`, `.grow-y`, `.draw-view`, see globals.css); `motion` is kept for the counter, carousel, layout animation of the board and the progress bar.

## 5. Landing page (9 sections, P1.1)
Product mockups reuse the app dashboard look (neutral sidebar, gradient greeting, labelled charts, icon badges) with a quiet "Sample workspace" caption. All scroll-in motion is CSS-only (`animation-timeline: view()`): content is visible without JS and with reduced motion. Sections are separated by spacing and a 1px border (no tinted alternating bands). Pill eyebrows only where they add information.
1. Hero — word-reveal headline with underline draw, floating pill navbar (Product mega-menu, mobile sheet), live dashboard mockup (tilt/parallax), two floating chips outside the mock's content
2. Problem to structure — the five levels rise into place one after another as you scroll (no rotation)
3. Feature grid — roles, projects and sprints, tasks, comments/mentions, notifications, activity; gradient-border cards with pointer glow
4. Product tour — dark stage with a carousel (Deliver board / Roles / Track charts); centre card live, neighbours dimmed; keyboard, buttons and labelled dots
5. Client portal + billing — one story: progress ring and milestones, "pays by card", invoice turns Paid (Stripe signed webhook note), separate-boundary strip
6. Under the hood — tenant isolation diagram, four security points, the stack grouped Frontend / Backend / Infrastructure with brand icons (simple-icons), and counted engineering facts
7. How it works — four steps in a row with a progress line
8. Pricing teaser — Free / Pro, link to /pricing (the FAQ lives on /pricing only)
9. Final CTA panel on the aurora gradient + footer

## 6. App (after login)
### Shell
- **Sidebar (neutral, theme-following):** org switcher at the top (org name + plan label), grouped nav (Workspace / Account) with Lucide icons, active item = primary-soft background + left accent bar, overdue-count badge on Tasks, user card at the bottom (name + role). Collapsible.
- **Top bar:** ⌘K search, bell, theme toggle; breadcrumbs; page transitions.
### Owner/Manager dashboard
- **Greeting banner (gradient kept):** "Good morning, {name}" in Playfair Display + an action line with underlined links, e.g. "3 overdue tasks and 1 overdue invoice need you today" (when nothing is overdue: "You're all caught up"). "New project" button on the banner.
- **KPI cards (neutral):** big display number (Playfair, lining figures; count-up allowed when left-aligned), icon chip (↗ trend, ⚠ new today, ◷ outstanding), sparkline on the money card.
- **Project status donut:** center total; legend with direct count + percent; PLANNING hatched. Real 5 statuses.
- **Weekly activity bars:** value label on every bar, gridlines (0/15/30), inactive bars use `--chart-bar`, busiest day highlighted in primary and bold in the axis.
- **Recent activity:** icon tiles + "who did what", project and relative time.
- **Recent invoices table:** invoice no. (mono), client with initials avatar, due, amount (right-aligned, tabular, tight to the status column), status badge with icon using the real invoice statuses (DRAFT, OPEN, PAID, VOID): ✓ Paid, ◷ Open, and ⚠ Overdue = an OPEN invoice past its due date (derived in the UI). "View all" link.
- Also from v1: upcoming due list, billing chart, team workload (only if the API data exists).
### Other roles
- **Projects/Tasks:** drag-drop kanban, task detail sheet, status pills (icon + text), hover cards.
- **Team Member "My Work":** gradient greeting banner, today's focus, due soon, own board.
- **Client portal:** gradient banner (softer), progress ring, milestone timeline, invoice status.
- **Premium UX:** skeleton → fade-in, optimistic updates, keyboard shortcuts, onboarding checklist, illustrated empty states.

## 7. Phases
| Phase | Scope | Done when |
|---|---|---|
| P0 Foundation ✅ | tokens, fonts, deps, theme toggle, motion primitives, UI primitives, contrast script | (done; patch applied) |
| P0.1 Design revision ✅ | tokens v2 (neutral dark, neutral sidebar tokens, `--chart-bar`, status mapping, softer dark gradient), swap heading font to Playfair Display (serif, lining figures), remove global h1–h3 tracking, extend `check-design-tokens` pairs, update tests | `check:tokens`, typecheck, lint, all tests, build green; user checks both themes on localhost (done in code; visual check pending) |
| P1 Landing ✅ | landing page (9 sections after the P1.1 pass), navbar, footer; update marketing tests | all sections animate, reduced-motion OK, axe OK in both themes (verified in headless Chromium and jsdom) |
| P2 App shell | neutral sidebar (org switcher, icons, badges), top bar, ⌘K, breadcrumbs, page transition | all existing routes still work |
| P3 Owner/Manager dashboard | gradient banner + action line, KPIs, labelled charts, timeline, invoices table | uses real API data |
| P4 Projects/Tasks | kanban (dnd-kit), task sheet, pills | drag-drop persists via existing API |
| P5 Team Member + Client Portal | My Work, portal views | role/permission behavior unchanged |
| P6 Polish | Lighthouse (landing desktop ≥ 90, mobile ≥ 80), axe both themes, README screenshots/GIF | 662+ tests green |

## 8. Per-phase report (from Project Instructions §22)
Implemented / Files Changed / Dependencies / Verification (only what was actually run) / Notes.
After each phase, update `docs/UI_REDESIGN_PROGRESS.md`.

## 9. Design references (add to repo AND to Project knowledge)
Store in `docs/design-reference/`: `brightline-light.png`, `brightline-dark.png` (primary layout reference for the app dashboard),
`agencyops-violet-light.png`, `agencyops-violet-dark.png` (v1, superseded), `p0-localhost-dark-landing.png` (old landing layout recolored by P0).
New chats cannot see images unless they are in the repo or Project knowledge.
