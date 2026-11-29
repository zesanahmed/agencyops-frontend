import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { stubMatchMedia, stubObservers } from "@/test/dom-stubs";
import { CountUp, Reveal } from ".";

// Separate file on purpose: `motion` reads the OS reduced-motion setting once per module instance.
afterEach(() => vi.unstubAllGlobals());

describe("with prefers-reduced-motion", () => {
  beforeEach(() => {
    stubMatchMedia((q) => q.includes("prefers-reduced-motion"));
    stubObservers();
  });

  it("CountUp jumps straight to the final number without animating", async () => {
    render(<CountUp value={1234} />);
    expect(await screen.findByText("1,234")).toBeInTheDocument();
  });

  it("Reveal renders plain markup", () => {
    const { container } = render(<Reveal className="x">hello</Reveal>);
    expect(container.firstElementChild?.getAttribute("style")).toBeNull();
  });
});
