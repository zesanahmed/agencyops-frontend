import { Activity, AtSign, Bell, CreditCard, ShieldCheck, UsersRound } from "lucide-react";

/** Public copy shared by the home and pricing pages. Keep it true to the shipped product (marketing-content.test.tsx). */

export const EVERYTHING = [
  "Teams, projects, sprints and tasks",
  "Owner, manager and team-member roles",
  "Comments with mentions and the notification inbox",
  "Client portal, shared files and requests",
  "Invoices your clients can pay by card",
];

export const PLANS = [
  { id: "free", name: "Free", blurb: "Everything above, for getting started.", limit: "Listed limit: 5 members and 3 projects", cta: { href: "/register", label: "Create your workspace" }, variant: "secondary" as const },
  { id: "pro", name: "Pro", blurb: "The same features with no member or project limit.", limit: "Unlimited members and projects", cta: { href: "/register", label: "Start free, upgrade later" }, variant: "primary" as const },
];

export const FAQ = [
  { q: "How do I upgrade?", a: "The organization owner opens Settings, then Plan & billing, and chooses Upgrade to Pro. Checkout is hosted by Stripe; you never type card details into AgencyOps." },
  { q: "Who can change the plan?", a: "Only the owner. Managers can see which plan the organization is on." },
  { q: "Are the Free plan limits enforced?", a: "Not yet. The limits are listed for the Free plan, but the current release does not block anyone from adding members or projects." },
  { q: "Is this live billing?", a: "Payments in this deployment run in Stripe's test mode. Use the test card 4242 4242 4242 4242 with any future date and CVC; no real money moves." },
  { q: "How do my clients pay?", a: "Each client contact opens an invoice in the client portal and pays by card through Stripe. The invoice turns to paid only after Stripe confirms the payment to our server." },
];

export const STEPS = [
  { n: "01", title: "Set up the agency", body: "Create an organization and invite teammates with a one-time link. Each person joins as an owner, manager or team member." },
  { n: "02", title: "Plan the work", body: "Add a project, assign teams and people, then plan sprints with a goal and a date range." },
  { n: "03", title: "Run delivery", body: "Break sprints into tasks with a priority and an owner. Move them forward, discuss them in comments, and mention who needs to know." },
  { n: "04", title: "Share and get paid", body: "Invite the client's contacts to the portal, share the projects and tasks they should see, then send invoices they can pay online." },
];

/** Entries of the Product menu; each points at a section of the home page. */
export const PRODUCT_MENU = [
  { href: "/#features", icon: ShieldCheck, title: "Roles and teams", note: "Owner, manager and team member, per organization." },
  { href: "/#tour", icon: AtSign, title: "Tasks and conversation", note: "Priority, assignee, subtasks, comments and mentions." },
  { href: "/#client-portal", icon: UsersRound, title: "Client portal", note: "A separate, calmer sign-in for your clients." },
  { href: "/#client-portal", icon: CreditCard, title: "Invoices and payments", note: "Card payments through Stripe." },
  { href: "/#tour", icon: Activity, title: "Progress at a glance", note: "Status, activity and payments in charts." },
  { href: "/#under-the-hood", icon: Bell, title: "Security and isolation", note: "Each organization's data stays its own." },
];

/**
 * Engineering facts shown under "Under the hood". Counted on 2026-11-30 against agencyops-api@08f0b20 and this repo:
 * route handlers = `router.<verb>(` calls in non-test source; models = `model X {` blocks in the Prisma schema;
 * test files = `*.test.ts(x)`. Recount before publishing: these numbers go stale.
 */
export const FACTS = [
  { value: 141, label: "API endpoints" },
  { value: 36, label: "database models" },
  { value: 20, label: "backend test files" },
  { value: 76, label: "frontend test files" },
];
