# AgencyOps — UI Redesign Progress

Read `docs/UI_REDESIGN_PLAN.md` (v2) first. This file tracks status only. Update it at the end of every phase.

## Status
Current phase: **P0 + P0.1 + P1 done (commits pending) — next: P2 App shell**

- [x] P0 Foundation
- [x] P0.1 Design revision (tokens v2, display font swap, tracking fix)
- [x] P1 Landing page
- [ ] P2 App shell
- [ ] P3 Owner/Manager dashboard
- [ ] P4 Projects/Tasks
- [ ] P5 Team Member + Client Portal
- [ ] P6 Polish

## Decisions log
- Palette: Violet Aurora, light + dark both required. v2 (Plan §2) makes dark mode near-neutral and uses a deeper indigo primary.
- Sidebar: **neutral, theme-following** (off-white in light, own dark layer in dark). The earlier "dark indigo in both themes" decision is dropped.
- Greeting gradient banner on dashboards: **kept** (user likes it); softer dark version; plus an action line ("N overdue tasks and M overdue invoices need you today").
- Color = signal: one accent; green/amber/red only for status/money/urgency. Status badges = color + icon + text. Charts get value labels, gridlines, `--chart-bar` for inactive bars; PLANNING is hatched.
- Fonts: Geist (UI) + **Playfair Display** (serif display: h1/h2, greeting, hero, KPI numbers; user's choice) + Geist Mono. Replaced Plus Jakarta Sans (P0) and the briefly used Bricolage Grotesque (P0.1). Playfair has no tabular figures, so tables/money/centered numbers stay Geist; lining figures forced.
- New deps approved: motion, cmdk, @dnd-kit/core, @dnd-kit/sortable. Added in P0.1: @fontsource-variable/playfair-display (self-hosted display font, replaces the Jakarta package added in P0) 
- Tokens live in src/app/globals.css; theme preference key: `agencyops-theme` (light | dark | system).
- Backend changes are out of scope for the redesign; widgets whose data the API does not provide are skipped and reported.

## Handoff notes (fill after each phase)
### P0
- Last commit: (fill after you commit P0 — suggested: `feat(ui): add Violet Aurora tokens, theme toggle, motion primitives and UI primitives`)
- What was verified: `npm run check:tokens` (68/68 contrast checks, light + dark; no hard-coded hex), `npm run typecheck`, `npm run lint`, `npx vitest run` (75 files / 662 tests, was 644), `next build` OK, built HTML contains the no-flash theme script and the Plus Jakarta Sans file.
- Known issues / skipped widgets: status-planning/chart-3 use #c77700 and --success uses #0a7466 (v1 plan hex failed AA); accordion height snaps (opacity-only, rule 5); `PageTransition` and `ScrollProgress` built but not mounted yet.
- User review of P0 on localhost (dark landing): navy/purple dark tone felt too prominent; h2/h3 letter-spacing looks cramped (global -0.02em); old app/landing layouts only recolored. The "N" badge in the corner is the Next.js dev indicator (ignore).
### P0.1
- Last commit: (fill after you commit — suggested: `refactor(ui): neutral dark/sidebar tokens, Playfair Display headings, calmer heading tracking`)
- What was implemented: tokens v2 in `src/app/globals.css` (near-neutral dark layers, deeper indigo primary, neutral theme-following sidebar tokens incl. `--sidebar-active-foreground`, `--chart-bar`, status mapping with COMPLETED = ink, softer dark aurora gradient, `themeColor` updated); display font is Playfair Display (`font-display`, `--font-playfair`, applied to h1/h2 only; h3+ stay Geist; lining figures forced; `CountUp` uses `lining-nums`); removed the global h1–h3 letter-spacing (tracking now only in `text-hero` / `text-display` / `text-title`); `check-design-tokens` extended (sidebar active, primary-soft, chart-bar, completed-ink pairs).
- What was verified: `npm run check:tokens` (82/82 contrast checks, light + dark; no hard-coded hex), `npm run typecheck`, `npm run lint`, `npx vitest run` (75 files / 662 tests), `next build` OK, Playfair font file emitted and no Jakarta/Bricolage file left. Font file inspected: has `lnum` (lining figures) but no `tnum` (tabular figures).
- Known issues: Playfair's numerals/serif feel and thin strokes in dark mode must be checked by eye (please look at h1/h2 and numbers on localhost); not checked in a real browser (please check both themes on localhost); the existing sidebar/org shell does not use the new sidebar tokens yet (P2); the two existing dashboard charts still use `--success`/`--warning` fills (P3 redoes them); `--chart-bar` light is #8782be (preview used #8f8bc4, which was 2.93:1 on the page background).
- Next phase: P1 Landing page

### P1
- Last commit: (fill after you commit — suggested: `feat(ui): redesign landing page with 12 animated sections, pill navbar and richer footer`)
- What was implemented: 12 sections on `/` (hero with word-reveal headline, tilt/parallax mockup and floating chips; tech marquee; problem to solution scroll-linked scatter; bento grid with spotlight hover; self-moving task board; role tabs; client portal with progress ring and milestones; billing card that turns Paid; analytics charts; security and tenant isolation diagram; sticky how-it-works timeline with growing line; pricing, FAQ accordion, dark CTA band). Floating pill navbar with a Product mega-menu (Radix NavigationMenu), 4-column footer, `ScrollProgress` mounted on marketing pages. Shared copy moved to `src/lib/marketing-content.ts` (pricing page uses it too). New tokens `--band*` for the CTA band. Below-the-fold interactive sections are lazy-loaded (`next/dynamic`).
- What was verified: `npm run check:tokens` (86/86), `npm run typecheck`, `npm run lint`, `npx vitest run` (75 files / 667 tests, was 662), `next build` OK (`/` is static), built HTML of `/` contains all 12 sections and 1 h1. Tests added: sections, single h1, no fake social proof or unbuilt features, sample-data labels, FAQ accordion, Product menu, axe on the home page.
- Known issues: not checked in a real browser (animations, tilt, scroll-linked effects, both themes, mobile) and Lighthouse not run (P6); jsdom axe cannot check colour contrast (tokens are checked by `check:tokens`); illustrations use sample data and are labelled; invoice statuses in mockups use the real ones (Draft/Open/Paid); progress ring and sparkline use SVG stroke draw-in (documented exception in Plan rule 5); "Not yet" plan-limit enforcement is stated honestly in the FAQ; the old `Hierarchy` component is still used by the problem/solution section.
- Next phase: P2 App shell (neutral sidebar with org switcher, top bar, ⌘K, breadcrumbs, page transition)

## Starter prompt for a new chat
```
We are continuing the AgencyOps UI redesign (frontend repo only).
1. Read docs/UI_REDESIGN_PLAN.md (v2) and docs/UI_REDESIGN_PROGRESS.md from https://github.com/zesanahmed/agencyops-frontend (branch feat/ui-redesign). Look at docs/design-reference/ for the layout references.
2. Work ONLY on the next unchecked phase: <PHASE NAME>.
3. Follow the plan's hard rules and the Project Instructions. Inspect existing code first, plan briefly, implement, verify, then report.
4. Do not start the following phase.
```
