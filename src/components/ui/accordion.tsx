"use client";

import * as React from "react";
import { Accordion as A } from "radix-ui";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export const Accordion = A.Root;

export const AccordionItem = ({ className, ...props }: React.ComponentProps<typeof A.Item>) => (
  <A.Item className={cn("border-b border-border", className)} {...props} />
);

export function AccordionTrigger({ className, children, ...props }: React.ComponentProps<typeof A.Trigger>) {
  return (
    <A.Header className="flex">
      <A.Trigger
        className={cn("group flex flex-1 items-center justify-between gap-4 py-4 text-left text-sm font-medium transition-colors hover:text-primary", className)}
        {...props}
      >
        {children}
        <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform duration-250 group-data-[state=open]:rotate-180" aria-hidden />
      </A.Trigger>
    </A.Header>
  );
}

/** Opacity-only reveal (the redesign animates transform/opacity only, so height snaps open). */
export function AccordionContent({ className, children, ...props }: React.ComponentProps<typeof A.Content>) {
  return (
    <A.Content className="overflow-hidden text-sm text-muted-foreground data-[state=open]:animate-fade-in" {...props}>
      <div className={cn("pb-4", className)}>{children}</div>
    </A.Content>
  );
}
