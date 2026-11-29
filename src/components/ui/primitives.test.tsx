import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { stubMatchMedia, stubObservers } from "@/test/dom-stubs";
import { a11yViolations } from "@/test/axe";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./accordion";
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from "./command";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select";
import { Sheet, SheetContent, SheetHeader, SheetTrigger } from "./sheet";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./tooltip";

beforeEach(() => {
  stubMatchMedia();
  stubObservers();
  HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext;
});
afterEach(() => vi.unstubAllGlobals());

describe("Accordion", () => {
  it("opens and closes an item with the keyboard-accessible trigger", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Accordion type="single" collapsible>
        <AccordionItem value="a"><AccordionTrigger>Is it secure?</AccordionTrigger><AccordionContent>Yes, tenant-isolated.</AccordionContent></AccordionItem>
      </Accordion>,
    );
    const trigger = screen.getByRole("button", { name: "Is it secure?" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Yes, tenant-isolated.")).toBeVisible();
    expect(await a11yViolations(container)).toEqual([]);
  });
});

describe("Command", () => {
  it("filters items as the user types and shows the empty state", async () => {
    const user = userEvent.setup();
    render(
      <Command label="Search">
        <CommandInput placeholder="Search…" />
        <CommandList>
          <CommandEmpty>No results.</CommandEmpty>
          <CommandItem>Projects</CommandItem>
          <CommandItem>Invoices</CommandItem>
        </CommandList>
      </Command>,
    );
    await user.type(screen.getByPlaceholderText("Search…"), "inv");
    expect(screen.getByText("Invoices")).toBeInTheDocument();
    expect(screen.queryByText("Projects")).not.toBeInTheDocument();
    await user.clear(screen.getByPlaceholderText("Search…"));
    await user.type(screen.getByPlaceholderText("Search…"), "zzz");
    expect(screen.getByText("No results.")).toBeInTheDocument();
  });
});

describe("Sheet", () => {
  it("opens as a labelled dialog from its trigger", async () => {
    const user = userEvent.setup();
    render(
      <Sheet>
        <SheetTrigger>Open task</SheetTrigger>
        <SheetContent><SheetHeader title="Task details" /></SheetContent>
      </Sheet>,
    );
    await user.click(screen.getByRole("button", { name: "Open task" }));
    const dialog = await screen.findByRole("dialog", { name: "Task details" });
    expect(within(dialog).getByRole("button", { name: "Close" })).toBeInTheDocument();
  });
});

describe("Popover, Tooltip, Select", () => {
  it("Popover shows its content on click", async () => {
    const user = userEvent.setup();
    render(<Popover><PopoverTrigger>Filters</PopoverTrigger><PopoverContent>Status filter</PopoverContent></Popover>);
    await user.click(screen.getByRole("button", { name: "Filters" }));
    expect(await screen.findByText("Status filter")).toBeInTheDocument();
  });

  it("Tooltip appears on keyboard focus", async () => {
    const user = userEvent.setup();
    render(<TooltipProvider delayDuration={0}><Tooltip><TooltipTrigger>Help</TooltipTrigger><TooltipContent>More info</TooltipContent></Tooltip></TooltipProvider>);
    await user.tab();
    expect((await screen.findAllByText("More info")).length).toBeGreaterThan(0);
  });

  it("Select renders a labelled combobox with its current value", () => {
    render(
      <Select defaultValue="active">
        <SelectTrigger aria-label="Status"><SelectValue /></SelectTrigger>
        <SelectContent><SelectItem value="active">Active</SelectItem><SelectItem value="done">Completed</SelectItem></SelectContent>
      </Select>,
    );
    expect(screen.getByRole("combobox", { name: "Status" })).toHaveTextContent("Active");
  });
});
