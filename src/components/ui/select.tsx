"use client";

import * as React from "react";
import { Select as S } from "radix-ui";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export const Select = S.Root;
export const SelectGroup = S.Group;
export const SelectValue = S.Value;

export function SelectTrigger({ className, children, ...props }: React.ComponentProps<typeof S.Trigger>) {
  return (
    <S.Trigger
      className={cn(
        "flex h-9 w-full items-center justify-between gap-2 rounded-md border border-border-strong bg-surface px-3 text-sm transition-colors hover:bg-surface-muted focus-visible:outline-2 disabled:cursor-not-allowed disabled:opacity-50 data-[placeholder]:text-muted-foreground",
        className,
      )}
      {...props}
    >
      {children}
      <S.Icon asChild><ChevronDown className="size-4 shrink-0 text-muted-foreground" aria-hidden /></S.Icon>
    </S.Trigger>
  );
}

export function SelectContent({ className, children, position = "popper", ...props }: React.ComponentProps<typeof S.Content>) {
  return (
    <S.Portal>
      <S.Content
        position={position}
        sideOffset={6}
        className={cn(
          "z-50 max-h-72 min-w-(--radix-select-trigger-width) overflow-hidden rounded-lg border border-border bg-surface shadow-(--shadow-pop) data-[state=closed]:animate-pop-out data-[state=open]:animate-pop-in",
          className,
        )}
        {...props}
      >
        <S.Viewport className="p-1">{children}</S.Viewport>
      </S.Content>
    </S.Portal>
  );
}

export function SelectItem({ className, children, ...props }: React.ComponentProps<typeof S.Item>) {
  return (
    <S.Item
      className={cn("relative flex cursor-pointer select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[highlighted]:bg-surface-muted", className)}
      {...props}
    >
      <S.ItemIndicator className="absolute left-2 inline-flex"><Check className="size-4 text-primary" aria-hidden /></S.ItemIndicator>
      <S.ItemText>{children}</S.ItemText>
    </S.Item>
  );
}

export const SelectLabel = ({ className, ...props }: React.ComponentProps<typeof S.Label>) => (
  <S.Label className={cn("px-2 py-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground", className)} {...props} />
);
export const SelectSeparator = ({ className, ...props }: React.ComponentProps<typeof S.Separator>) => (
  <S.Separator className={cn("my-1 h-px bg-border", className)} {...props} />
);
