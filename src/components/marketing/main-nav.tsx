"use client";

import Link from "next/link";
import { NavigationMenu as N } from "radix-ui";
import { ArrowRight, ChevronDown } from "lucide-react";
import { PRODUCT_MENU } from "@/lib/marketing-content";

const LINKS = [
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];
const ITEM = "rounded-full px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground";

/** Desktop navigation: a Product mega-menu plus plain links. Keyboard and screen-reader friendly (Radix NavigationMenu). */
export function MainNav() {
  return (
    <N.Root aria-label="Main" className="relative hidden md:block">
      <N.List className="flex items-center gap-1">
        <N.Item>
          <N.Trigger className={`${ITEM} group inline-flex items-center gap-1 data-[state=open]:bg-primary-soft data-[state=open]:text-sidebar-active-foreground`}>
            Product <ChevronDown className="size-3.5 transition-transform duration-250 group-data-[state=open]:rotate-180" aria-hidden />
          </N.Trigger>
          <N.Content className="absolute left-0 top-full z-50 mt-3 w-[34rem] rounded-2xl border border-border bg-surface p-3 shadow-(--shadow-pop) data-[state=open]:animate-pop-in">
            <ul className="grid grid-cols-2 gap-1">
              {PRODUCT_MENU.map((m) => (
                <li key={m.href}>
                  <N.Link asChild>
                    <Link href={m.href} className="flex gap-3 rounded-xl p-3 transition-colors hover:bg-surface-muted">
                      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary-soft text-sidebar-active-foreground"><m.icon className="size-4" aria-hidden /></span>
                      <span><span className="block text-sm font-medium">{m.title}</span><span className="block text-xs text-muted-foreground">{m.note}</span></span>
                    </Link>
                  </N.Link>
                </li>
              ))}
            </ul>
            <div className="mt-2 border-t border-border px-3 pt-3 text-sm">
              <N.Link asChild><Link href="/services" className="inline-flex items-center gap-1 font-medium text-sidebar-active-foreground hover:underline">See everything in the product <ArrowRight className="size-4" aria-hidden /></Link></N.Link>
            </div>
          </N.Content>
        </N.Item>
        {LINKS.map((l) => <N.Item key={l.href}><N.Link asChild><Link href={l.href} className={ITEM}>{l.label}</Link></N.Link></N.Item>)}
      </N.List>
    </N.Root>
  );
}
