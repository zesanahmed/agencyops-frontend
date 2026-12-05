"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { UserMenu } from "@/components/layout/user-menu";
import { ThemeSwitch } from "@/components/shared/theme-switch";
import { useAuth } from "@/features/auth/auth-provider";

function AuthActions() {
  const { status } = useAuth();
  // "unavailable" means a session probably exists but the server was unreachable: still offer the way back in.
  const signedIn = status === "authenticated" || status === "unavailable";
  const pending = status === "unknown";
  const onOrganizations = usePathname() === "/organizations"; // already there: no need for the shortcut
  // While the session is unknown (always the case in the server HTML) both variants are rendered and CSS picks one from the
  // hint cookie, so the buttons are visible at first paint and nothing shifts. Once known, only the matching variant remains.
  return (
    <div className="contents" data-auth-pending={pending ? "" : undefined}>
      {!signedIn && (
        <div className="auth-anon contents">
          <Button asChild variant="ghost" size="sm" className="hidden rounded-full px-4 sm:inline-flex"><Link href="/login">Sign in</Link></Button>
          <Button asChild size="sm" className="rounded-full px-4"><Link href="/register">Get started</Link></Button>
        </div>
      )}
      {(signedIn || pending) && (
        <div className="auth-member contents">
          {!onOrganizations && <Button asChild size="sm" className="hidden rounded-full px-4 sm:inline-flex"><Link href="/organizations">Open workspace</Link></Button>}
          {/* Avatar menu (profile, sign out). While the session is still being confirmed, a same-size placeholder keeps the pill from shifting. */}
          {signedIn ? <UserMenu /> : <span aria-hidden className="size-8 rounded-full bg-surface-muted" />}
        </div>
      )}
    </div>
  );
}

/** Light/dark switch plus auth actions. Signed-in visitors get the workspace shortcut and their account menu; anonymous ones get sign-in/sign-up. */
export function HeaderActions() {
  return (
    <>
      <ThemeSwitch />
      <AuthActions />
    </>
  );
}
