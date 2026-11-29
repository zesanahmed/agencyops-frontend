"use client";

import * as React from "react";
import { Command as C } from "cmdk";
import { Dialog as D } from "radix-ui";
import { Search } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export function Command({ className, ...props }: React.ComponentProps<typeof C>) {
  return <C className={cn("flex w-full flex-col overflow-hidden rounded-lg bg-surface text-foreground", className)} {...props} />;
}

/** ⌘K palette container. Pass `open`/`onOpenChange`; put CommandInput/CommandList inside. */
export function CommandDialog({ children, title = "Command palette", ...props }: React.ComponentProps<typeof Dialog> & { title?: string }) {
  return (
    <Dialog {...props}>
      <DialogContent className="top-[18%] max-w-xl -translate-y-0 overflow-hidden p-0">
        <D.Title className="sr-only">{title}</D.Title>
        <D.Description className="sr-only">Type to search, use the arrow keys to move and Enter to select.</D.Description>
        <Command shouldFilter>{children}</Command>
      </DialogContent>
    </Dialog>
  );
}

export function CommandInput({ className, ...props }: React.ComponentProps<typeof C.Input>) {
  return (
    <div className="flex items-center gap-2 border-b border-border px-4">
      <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
      <C.Input className={cn("h-12 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground", className)} {...props} />
    </div>
  );
}

export const CommandList = ({ className, ...props }: React.ComponentProps<typeof C.List>) => (
  <C.List className={cn("max-h-80 overflow-y-auto p-1", className)} {...props} />
);
export const CommandEmpty = ({ className, ...props }: React.ComponentProps<typeof C.Empty>) => (
  <C.Empty className={cn("py-8 text-center text-sm text-muted-foreground", className)} {...props} />
);
export const CommandGroup = ({ className, ...props }: React.ComponentProps<typeof C.Group>) => (
  <C.Group
    className={cn("px-1 py-1 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wide [&_[cmdk-group-heading]]:text-muted-foreground", className)}
    {...props}
  />
);
export const CommandItem = ({ className, ...props }: React.ComponentProps<typeof C.Item>) => (
  <C.Item
    className={cn("flex cursor-pointer select-none items-center gap-2 rounded-sm px-2 py-2 text-sm outline-none data-[disabled=true]:opacity-50 data-[selected=true]:bg-surface-muted [&_svg]:size-4 [&_svg]:text-muted-foreground", className)}
    {...props}
  />
);
export const CommandSeparator = ({ className, ...props }: React.ComponentProps<typeof C.Separator>) => (
  <C.Separator className={cn("-mx-1 my-1 h-px bg-border", className)} {...props} />
);
export const CommandShortcut = ({ className, ...props }: React.ComponentProps<"kbd">) => (
  <kbd className={cn("ml-auto rounded border border-border bg-surface-muted px-1.5 font-mono text-[11px] text-muted-foreground", className)} {...props} />
);
