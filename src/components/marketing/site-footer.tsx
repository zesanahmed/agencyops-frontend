import Link from "next/link";
import { Logo } from "@/components/shared/logo";

const COLUMNS = [
  { title: "Product", links: [{ href: "/services", label: "Everything in the product" }, { href: "/pricing", label: "Pricing" }, { href: "/client/login", label: "Client portal" }] },
  { title: "Company", links: [{ href: "/about", label: "About" }, { href: "/contact", label: "Contact" }] },
  { title: "Account", links: [{ href: "/login", label: "Sign in" }, { href: "/register", label: "Create your workspace" }] },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="reveal-stagger mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="space-y-3"><Logo /><p className="max-w-xs text-sm text-muted-foreground">Operations for small software agencies.</p></div>
        {COLUMNS.map((c) => (
          <nav key={c.title} aria-label={c.title === "Product" ? "Footer" : `Footer: ${c.title}`}>
            <p className="text-sm font-semibold">{c.title}</p>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              {c.links.map((l) => <li key={l.href}><Link href={l.href} className="hover:text-foreground">{l.label}</Link></li>)}
            </ul>
          </nav>
        ))}
      </div>
    </footer>
  );
}
