import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { stubMatchMedia, stubObservers } from "@/test/dom-stubs";
import { CountUp, Marquee, PageTransition, Reveal, SpotlightCard, Stagger, StaggerItem } from ".";

afterEach(() => vi.unstubAllGlobals());

describe("with motion allowed", () => {
  beforeEach(() => {
    stubMatchMedia();
    stubObservers();
  });

  it("Reveal, Stagger and PageTransition render their children", () => {
    render(
      <>
        <Reveal>reveal child</Reveal>
        <Stagger><StaggerItem>stagger child</StaggerItem></Stagger>
        <PageTransition>page child</PageTransition>
      </>,
    );
    for (const t of ["reveal child", "stagger child", "page child"]) expect(screen.getByText(t)).toBeInTheDocument();
  });

  it("CountUp renders the real number in the first paint", () => {
    render(<CountUp value={1234} />);
    expect(screen.getByText("1,234")).toHaveClass("tabular-nums");
  });
});

describe("static primitives", () => {
  it("Marquee duplicates its track for the loop and hides the copy from assistive tech", () => {
    const { container } = render(<Marquee><span>Next.js</span></Marquee>);
    expect(screen.getAllByText("Next.js")).toHaveLength(2);
    expect(container.querySelector(".marquee-dup")).toHaveAttribute("aria-hidden", "true");
  });

  it("SpotlightCard renders content and tracks the pointer through CSS variables", () => {
    const { container } = render(<SpotlightCard>card body</SpotlightCard>);
    const card = container.firstElementChild as HTMLElement;
    card.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, clientX: 20, clientY: 10 }));
    expect(screen.getByText("card body")).toBeInTheDocument();
    expect(card.style.getPropertyValue("--mx")).toMatch(/px$/);
  });
});

describe("nothing is hidden in the server HTML", () => {
  it("Reveal, Stagger, PageTransition and CountUp render visible content without inline opacity", () => {
    const html = renderToStaticMarkup(
      <>
        <Reveal>reveal child</Reveal>
        <Stagger><StaggerItem>stagger child</StaggerItem></Stagger>
        <PageTransition>page child</PageTransition>
        <CountUp value={1234} />
      </>,
    );
    expect(html).not.toMatch(/opacity\s*:\s*0/);
    for (const t of ["reveal child", "stagger child", "page child", "1,234"]) expect(html).toContain(t);
  });
});
