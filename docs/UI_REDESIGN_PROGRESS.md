# AgencyOps — UI Redesign Progress

Read `docs/UI_REDESIGN_PLAN.md` (v2) first. This file tracks status only. Update it at the end of every phase.

## Status
Current phase: **P0 + P0.1 + P1 + P1.1 + P2 + P3 done (commits pending) — next: P4 Projects/Tasks**

- [x] P0 Foundation
- [x] P0.1 Design revision (tokens v2, display font swap, tracking fix)
- [x] P1 Landing page
- [x] P1.1 Landing pass 2 (user review + independent review)
- [x] P2 App shell
- [x] P3 Owner/Manager dashboard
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

### P1.1 (landing pass 2)
- Last commit: (fill after you commit — suggested: `refactor(marketing): consolidate landing into 9 sections, CSS scroll reveals, product tour carousel and under-the-hood stack`)
- Why: user review (navbar spacing, problem-section animation, plain cards, generic "Built with") plus an independent review (hidden content in server HTML, tall page, overlapping chips, contrast, nested buttons).
- What changed: navbar (equal 12px padding, pill buttons, more opaque, mobile sheet, aria-label with current theme); hero (smaller headline, two chips outside the mock, caption "Sample workspace"); problem section rises card by card (no rotation, no low-contrast label); gradient-hairline feature cards; dark-stage product tour carousel replacing the board, roles and analytics sections; client portal + billing merged; "Under the hood" with brand icons, grouped stack and counted facts (141 endpoints, 36 models, 20 backend and 76 frontend test files, counted 2026-11-30); how-it-works as a horizontal stepper; pricing teaser (FAQ left on /pricing); CTA on the aurora gradient; `Reveal`/`Stagger`/`PageTransition` are now CSS-only and `CountUp` shows the real number in the first paint; new tokens/pairs in `check:tokens`.
- Found and fixed along the way: a React hydration error (#418) caused by buttons nested inside a button in the carousel previews; it reset the theme class on load in production.
- What was verified: typecheck, lint, `check:tokens` (96/96), `npx vitest run` (76 files / 670 tests), `next build`; real headless Chromium screenshots at 1440 and 390 in light and dark (no horizontal scroll, no hidden content after scrolling); Lighthouse on `/` (mobile): Accessibility 100, Best Practices 100, SEO 100, CLS 0, LCP 1.1 s, FCP 1.1 s.
- Known issues / not met: Lighthouse Performance is 68 (mobile) and 54 (desktop) in the sandbox because of Total Blocking Time (3.4-4.6 s) from rendering tasks; `/about` scores 90 in the same environment, so the landing is heavier, but the sandbox uses software rendering and cannot be trusted for absolute numbers: re-measure on your machine (P6). Blur filters and scroll-driven animations were ruled out by experiment. The page is 8,582 px tall at 1440 (independent review asked for about 5,200). No 768/1024/1920 screenshots. Scroll reveals need `animation-timeline: view()` (Chromium, Safari 26+); other browsers show the final state without animation. Invoice statuses on the page use the real ones (Draft/Open/Paid).
- Next phase: P2 App shell

### P2 (app shell)
- Last commit: (fill after you commit — suggested: `feat(ui): neutral collapsible sidebar, org card with plan, user card, ⌘K command palette and page transition`)
- What was implemented: neutral theme-following sidebar on the `--sidebar*` tokens (org card at the top with initials, name and plan, grouped nav Workspace / People / Business / Account, active item = `sidebar-active` background + left accent bar, user card at the bottom with name + role and the account menu, collapse to an icons-only rail with tooltips, state persisted under `agencyops-sidebar`); one shared nav list (`nav-model.ts`) used by the sidebar and the palette, still hidden by permission (UX only); danger-soft count badge on "My work" = the caller's own overdue tasks; top bar = breadcrumbs, search pill, theme toggle, bell (account menu moved to the sidebar user card); ⌘K / Ctrl+K command palette (pages, projects, clients, theme; lists fetched only while open and only if the caller may read them); mobile nav now uses the `Sheet` (left) instead of the Dialog hack; `template.tsx` in `[organizationId]` mounts `PageTransition` so every page inside an organization eases in (CSS, opacity + 8px, reduced-motion respected by the global rule).
- What was verified: `npm run check:tokens` (102/102; added sidebar-muted / sidebar-foreground / muted-foreground on surface-muted), `npm run typecheck`, `npm run lint`, `npx vitest run` (81 files / 693 tests, was 676 at the start of this phase), `next build` OK. New tests: nav grouping and active state, overdue badge, collapsed rail, collapse button, axe on the sidebar expanded and collapsed, `countOverdue`, command palette (lists, filter, navigate, theme, permission hiding, no fetch while closed, shortcut, trigger), page-transition template.
- Known issues / decisions: NOT checked in a real browser (the app needs the backend and a signed-in session; please check both themes, the accent bar, the collapsed rail, the mobile sheet and ⌘K on localhost); the plan's "overdue badge on Tasks" has no Tasks page, so it sits on "My work" and counts only the caller's own overdue tasks (no org-wide task endpoint; it reuses the My work fan-out, up to 1 + 12 requests, shared cache with the My work page); the plan label in the org card needs `billing:read`, otherwise the role is shown; the palette cannot search tasks (no endpoint) and lists at most 100 projects / 100 clients; the rail width snaps instead of animating (plan rule 5); the desktop sidebar no longer shows the logo (matches the reference; the mobile header still does); `UserMenu` is still used on /organizations and /profile; `useBilling` is now called from the org switcher for owners.
- Next phase: P3 Owner/Manager dashboard (not started)

### P3 (Owner/Manager dashboard)
- Last commit: (fill after you commit — suggested: `feat(ui): owner/manager dashboard with gradient greeting, KPI cards, status donut, weekly activity, recent activity and invoices`)
- What was implemented: `Overview` rebuilt (page h1 is now the greeting banner). Gradient greeting banner in Playfair with an action line ("N overdue tasks and M overdue invoices need you today" with links, or "You're all caught up") and the New project button; 4 neutral KPI cards (Active projects, Tasks completed, Overdue tasks, Paid this month with a 6-month sparkline and outstanding amount) with icon+text chips; project status donut (center total, legend with count and percent, PLANNING hatched); weekly activity bars (value label on every bar, 0/half/top gridlines, `--chart-bar` inactive, busiest day primary + bold); recent activity (icon tiles, bold actor, project, relative time); recent invoices table (mono number, client avatar, due, right-aligned tabular amount, status badge with icon, unpaid past due = "Overdue"); "Due soon" task list. Sections are gated by permission (invoice:read, client:read, activity:read) and make no request without it. `useNow` refreshes the clock every minute. Removed `BillingGlance`, `InvoiceSummaryChart`, `WorkDistributionChart` (replaced); `billing.test.tsx` became `invoice-summary.test.ts`.
- Data (all existing endpoints, no backend change): projects list (status, createdAt, taskCounts) + the existing per-project task fan-out (overdue/due soon), invoices (latest 100), activity (latest 100), clients (latest 100, names only). New tests: 15 metric tests + 6 dashboard tests (links, caught-up line, legend/bars/table, permission gating with no requests, empty state, axe).
- What was verified: `npm run check:tokens` (102/102, no new tokens), `npm run typecheck`, `npm run lint`, `npx vitest run` (83 files / 708 tests, was 81 / 693), `next build` OK; headless Chromium with the API mocked at 1440 and 390 in light and dark: no horizontal scroll, no page errors, `dark` class applied, table scrolls inside its card on mobile.
- Known issues / decisions: checked against MOCKED API responses, not the real backend (please check on localhost with real data); no completion timestamp exists, so "Tasks completed" shows "% of all tasks" instead of "% vs last week"; "new today" on Overdue tasks = tasks whose due day was yesterday; weekly counts use the latest 100 activity events and say so when the page is full; overdue tasks come from the existing fan-out (up to 12 open projects, 100 tasks each) and keep the existing note; activity limit 100 is assumed valid (tasks/projects use it); the banner's overdue-tasks link goes to Projects (no org-wide task page); money figures are one currency (most common) with a note; SKIPPED: team workload (no per-member endpoint; deriving it from the truncated fan-out would mislead) and the old billing bar chart (replaced by the Paid KPI + invoices table). Playfair is used for the banner and KPI numbers (left-aligned); table/money columns stay Geist.
- Next phase: P4 Projects/Tasks (not started)

## Open items before P4
- Landing performance: Lighthouse Performance 68 mobile / 54 desktop in the sandbox (TBT); re-measure on a real machine, then trim if needed. Page height 8,582 px at 1440. No screenshots at 768, 1024, 1920 yet.

## Tooling notes (for any new chat)
- The sandbox can `git clone` from GitHub and use the npm registry. Chrome is not installed, but a real headless browser works: `npm i @sparticuz/chromium puppeteer-core` in a scratch folder (e.g. /tmp/shot), launch with `executablePath: await chromium.executablePath()` and `headless: "shell"`. Lighthouse works the same way (`npm i lighthouse`, launch the browser with `--remote-debugging-port=NNNN`, pass `port` to Lighthouse). Sandbox rendering is software-only, so absolute performance numbers are pessimistic.
- Each tool call is a separate process: start `next start -p PORT` in the SAME command as the screenshot script and `pkill -f "next start"` at the end.
- Set the theme with `evaluateOnNewDocument(() => localStorage.setItem("agencyops-theme", "dark"))`. For full-page screenshots scroll to the bottom and stay there: scroll-driven reveals hide content below the fold when you scroll back to the top. Check `pageerror` events: a nested `<button>` inside a `<button>` caused React hydration error #418 and wiped the theme class.
- Tests: jsdom lacks matchMedia, IntersectionObserver and ResizeObserver (use `src/test/dom-stubs.ts`); the home page lazy-loads two sections, so await their headings; `motion` caches the reduced-motion setting per module, so reduced-motion tests live in their own file.
- Landing facts in `src/lib/marketing-content.ts` (endpoints, models, test files) are counted numbers: recount before publishing.
- Delivery: no GitHub access from the sandbox. Deliver a `git diff` patch relative to the branch HEAD (excluding docs/), plus updated PLAN/PROGRESS files. The user applies it, deletes the patch file and commits.

## Starter prompt for a new chat
```
We are continuing the AgencyOps UI redesign (frontend repo only).
1. Read docs/UI_REDESIGN_PLAN.md (v2) and docs/UI_REDESIGN_PROGRESS.md from https://github.com/zesanahmed/agencyops-frontend (branch feat/ui-redesign). Look at docs/design-reference/ for the layout references.
2. Work ONLY on the next unchecked phase: <PHASE NAME>.
3. Follow the plan's hard rules and the Project Instructions. Inspect existing code first, plan briefly, implement, verify, then report.
4. Do not start the following phase.
```
