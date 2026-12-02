import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { stubMatchMedia, stubObservers } from "@/test/dom-stubs";
import { a11yViolations } from "@/test/axe";

vi.mock("next/link", () => ({ default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => <a href={href} {...rest}>{children}</a> }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }), usePathname: () => "/", useSearchParams: () => new URLSearchParams() }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

import HomePage from "./(marketing)/page";
import ServicesPage from "./(marketing)/services/page";
import PricingPage from "./(marketing)/pricing/page";
import AboutPage from "./(marketing)/about/page";
import { MainNav } from "@/components/marketing/main-nav";

/** Public copy must describe the product as it is: these claims were true once and became false when the features shipped. */
const STALE = [/client collaboration is coming/i, /portal[^.]*isn.t available yet/i, /nothing in agencyops collects payment/i, /billing is being built/i, /paid plans and online payments are on the roadmap/i, /invoices with card payments[^.]*in development/i, /not yet\. online billing/i];

beforeEach(() => {
  stubMatchMedia();
  stubObservers();
});
afterEach(() => vi.unstubAllGlobals());

/** The home page lazy-loads its lower sections; wait for the last one before asserting on the whole page. */
const homeReady = async () => {
  await screen.findByRole("heading", { name: /Clients see progress, not your internals/ }, { timeout: 4000 });
  await screen.findByRole("heading", { name: /See it work, one view at a time/ }, { timeout: 4000 });
};

describe("marketing copy matches the shipped product", () => {
  it.each([["home", <HomePage key="h" />], ["product", <ServicesPage key="s" />], ["pricing", <PricingPage key="p" />], ["about", <AboutPage key="a" />]])("%s page makes no stale 'coming soon' claims", async (n, ui) => {
    const { container } = render(ui);
    if (n === "home") await homeReady();
    const text = container.textContent ?? "";
    for (const re of STALE) expect(text).not.toMatch(re);
  });

  it("the home page presents the client portal and invoices as available, with a way in", async () => {
    render(<HomePage />);
    await homeReady();
    expect(screen.getByRole("heading", { name: /Clients see progress, not your internals/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Open the client portal/ })).toHaveAttribute("href", "/client/login");
    expect(screen.getByRole("heading", { name: /Invoices that get paid/ })).toBeInTheDocument();
  });

  it("the home page has at least eight sections and a single h1", async () => {
    const { container } = render(<HomePage />);
    await homeReady();
    expect(container.querySelectorAll("h1")).toHaveLength(1);
    expect(container.querySelectorAll("section[aria-labelledby]").length).toBeGreaterThanOrEqual(8);
    expect(container.querySelector("h1")).toHaveTextContent(/Know what's moving, what's stuck, and who owns it\./);
    for (const t of [/Agency work gets lost between tools/, /One place for the whole delivery chain/, /See it work, one view at a time/, /Clients see progress, not your internals/, /Each organization's data stays its own/, /From a new workspace to paid invoices/, /Start free/, /Set up in a few minutes/]) {
      expect(screen.getByRole("heading", { name: t })).toBeInTheDocument();
    }
  });

  it("the home page shows only real features, labels illustrations as sample data and invents no social proof", async () => {
    const { container } = render(<HomePage />);
    await homeReady();
    const text = container.textContent ?? "";
    expect(text).not.toMatch(/time tracking|gantt|resource planning|ai assistant|testimonial|trusted by|\d[\d,]* teams/i);
    expect(screen.getAllByText(/illustrative data/i).length).toBeGreaterThanOrEqual(3);
    expect(screen.getByText(/test mode/i)).toBeInTheDocument();
  });

  it("the product tour is an accessible carousel that moves to the next slide", async () => {
    const user = userEvent.setup();
    render(<HomePage />);
    await homeReady();
    expect(screen.getByRole("group", { name: "1 of 3: Deliver" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Next slide" }));
    expect(screen.getByRole("group", { name: "2 of 3: Roles" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Show Track" }));
    expect(screen.getByRole("group", { name: "3 of 3: Track" })).toBeInTheDocument();
  });

  it("switching the Roles tabs keeps every panel mounted so the card never changes size, and only the chosen one is exposed", async () => {
    const user = userEvent.setup();
    render(<HomePage />);
    await homeReady();
    await user.click(screen.getByRole("button", { name: "Show Roles" }));
    const group = screen.getByRole("group", { name: "Role" });
    await user.click(within(group).getByRole("button", { name: "Team member" }));
    expect(within(group).getByRole("button", { name: "Team member" })).toHaveAttribute("aria-pressed", "true");
    const panels = [...group.parentElement!.querySelectorAll(":scope > .grid > div")];
    expect(panels).toHaveLength(3);
    expect(panels.map((p) => p.hasAttribute("inert"))).toEqual([true, true, false]);
  });

  it("the stack is a decorative ticker with the same facts available to screen readers", async () => {
    const { container } = render(<HomePage />);
    await homeReady();
    const ticker = container.querySelector("#stack .marquee");
    expect(ticker).toBeInTheDocument();
    expect(ticker!.querySelector(".marquee-dup")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByRole("heading", { name: "Frontend" })).toBeInTheDocument();
    expect(screen.getByText(/Next\.js: App Router/)).toBeInTheDocument();
  });

  it("the home page names the stack and counts real engineering facts, and sends the FAQ to /pricing", async () => {
    render(<HomePage />);
    await homeReady();
    for (const t of ["Frontend", "Backend", "Infrastructure", "Next.js", "Prisma", "Stripe"]) expect(screen.getAllByText(t).length).toBeGreaterThan(0);
    expect(screen.getByText("API endpoints")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Is this live billing?" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Compare plans and read the FAQ/ })).toHaveAttribute("href", "/pricing");
  });

  it("the home page has no accessibility violations", async () => {
    const { container } = render(<HomePage />);
    await homeReady();
    expect(await a11yViolations(container)).toEqual([]);
  });

  it("the product page lists the portal, attachments, activity and invoices", () => {
    render(<ServicesPage />);
    for (const t of ["Clients and a separate portal", "Invoices and card payments", "Attachments", "Activity feed"]) expect(screen.getByRole("heading", { name: t })).toBeInTheDocument();
    expect(screen.getByText(/Not part of this release: an AI project assistant/)).toBeInTheDocument(); // the one thing that really isn't built
  });

  it("pricing offers Free and Pro, stays honest about limits and test mode, and invents no prices", () => {
    const { container } = render(<PricingPage />);
    expect(screen.getByRole("heading", { name: "Free" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Pro" })).toBeInTheDocument();
    expect(screen.getByText(/Not yet\. The limits are listed/)).toBeInTheDocument();
    expect(screen.getByText(/test mode/i)).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/[$€£]\s?\d/); // no made-up prices
  });

  it("the Product menu opens and links into the page sections", async () => {
    const user = userEvent.setup();
    render(<MainNav />);
    await user.click(screen.getByRole("button", { name: /Product/ }));
    expect(await screen.findByRole("link", { name: /Client portal/ })).toHaveAttribute("href", "/#client-portal");
    expect(screen.getByRole("link", { name: /See everything in the product/ })).toHaveAttribute("href", "/services");
  });
});
