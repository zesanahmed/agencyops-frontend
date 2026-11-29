"use client";

import * as React from "react";
import { Dialog as D } from "radix-ui";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export const Sheet = D.Root;
export const SheetTrigger = D.Trigger;
export const SheetClose = D.Close;

type Side = "right" | "left" | "top" | "bottom";

const SIDE: Record<Side, string> = {
  right: "inset-y-0 right-0 h-full w-full max-w-md border-l data-[state=open]:animate-sheet-in-right data-[state=closed]:animate-sheet-out-right",
  left: "inset-y-0 left-0 h-full w-full max-w-md border-r data-[state=open]:animate-sheet-in-left data-[state=closed]:animate-sheet-out-left",
  top: "inset-x-0 top-0 max-h-[85dvh] border-b data-[state=open]:animate-sheet-in-top data-[state=closed]:animate-sheet-out-top",
  bottom: "inset-x-0 bottom-0 max-h-[85dvh] border-t data-[state=open]:animate-sheet-in-bottom data-[state=closed]:animate-sheet-out-bottom",
};

/** Slide-over panel (task details, filters, mobile nav). Built on the Radix dialog: focus trap, Esc, scroll lock. */
export function SheetContent({ className, children, side = "right", ...props }: React.ComponentProps<typeof D.Content> & { side?: Side }) {
  return (
    <D.Portal>
      <D.Overlay className="fixed inset-0 z-50 bg-foreground/40 data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in" />
      <D.Content className={cn("fixed z-50 overflow-y-auto border-border bg-surface p-6 shadow-(--shadow-pop) focus:outline-none", SIDE[side], className)} {...props}>
        {children}
        <D.Close className="absolute right-4 top-4 rounded-sm p-1 text-muted-foreground hover:bg-surface-muted hover:text-foreground" aria-label="Close">
          <X className="size-4" />
        </D.Close>
      </D.Content>
    </D.Portal>
  );
}

export function SheetHeader({ title, description }: { title: string; description?: string }) {
  return (
    <div className="mb-5 space-y-1 pr-6">
      <D.Title className="text-lg font-semibold">{title}</D.Title>
      {description ? <D.Description className="text-sm text-muted-foreground">{description}</D.Description> : <D.Description className="sr-only">{title}</D.Description>}
    </div>
  );
}
