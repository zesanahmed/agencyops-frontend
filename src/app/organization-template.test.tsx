import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import OrganizationTemplate from "./(app)/organizations/[organizationId]/template";

describe("organization route template", () => {
  it("wraps pages in the enter-only page transition", () => {
    render(<OrganizationTemplate><p>page</p></OrganizationTemplate>);
    expect(screen.getByText("page").parentElement).toHaveClass("animate-page-in");
  });
});
