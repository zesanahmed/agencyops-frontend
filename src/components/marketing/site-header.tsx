import { Logo } from "@/components/shared/logo";
import { HeaderActions } from "./header-actions";
import { MainNav } from "./main-nav";
import { MobileNav } from "./mobile-nav";

/**
 * Floating pill navbar, shared by the public site and the signed-in account pages (/organizations, /profile).
 * The logo always goes to the landing page. Equal 12px padding on both ends, solid enough that content underneath is not legible.
 */
export function SiteHeader() {
  return (
    <header className="sticky top-3 z-40 px-3 sm:px-4">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 rounded-full border border-border bg-surface/90 px-3 shadow-(--shadow-card) backdrop-blur-xl">
        <Logo />
        <MainNav />
        <div className="flex items-center gap-1.5">
          <HeaderActions />
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
