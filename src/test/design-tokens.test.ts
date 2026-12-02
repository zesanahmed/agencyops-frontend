import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";

describe("design tokens", () => {
  it("every text, graphic, landing-page and CTA pair passes WCAG contrast in light and dark, with no hard-coded colours in components", () => {
    // Throws (non-zero exit) when any pair fails; see scripts/check-design-tokens.mjs.
    const out = execFileSync("node", ["scripts/check-design-tokens.mjs"], { encoding: "utf8" });
    expect(out).toMatch(/Contrast: (\d+)\/\1 checks passed/);
    expect(out).toMatch(/no hard-coded colours/);
  });
});
