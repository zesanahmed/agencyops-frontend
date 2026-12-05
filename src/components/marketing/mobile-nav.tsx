"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/auth-provider";
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTrigger } from "@/components/ui/sheet";

const LINKS = [
  { href: "/services", label: "Product" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

/** Navigation sheet for small screens. */
export function MobileNav() {
  const [open, setOpen] = useState(false);
  const { status } = useAuth();
  const signedIn = status === "authenticated" || status === "unavailable"; // the sheet only renders once opened, so the status is known by then
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger aria-label="Open menu" className="inline-flex size-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground md:hidden">
        <Menu className="size-5" aria-hidden />
      </SheetTrigger>
      <SheetContent side="right" className="max-w-xs">
        <SheetHeader title="Menu" />
        <nav aria-label="Main (mobile)" className="flex flex-col gap-1">
          {LINKS.map((l) => (
            <SheetClose asChild key={l.href}><Link href={l.href} className="rounded-xl px-3 py-3 text-base font-medium hover:bg-surface-muted">{l.label}</Link></SheetClose>
          ))}
        </nav>
        <div className="mt-6 grid gap-2">
          {signedIn ? (
            <SheetClose asChild><Button asChild className="rounded-full" size="lg"><Link href="/organizations">Open workspace</Link></Button></SheetClose>
          ) : (
            <>
              <Button asChild className="rounded-full" size="lg"><Link href="/register">Get started</Link></Button>
              <Button asChild className="rounded-full" size="lg" variant="secondary"><Link href="/login">Sign in</Link></Button>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
