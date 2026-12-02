"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ThemeSwitch } from "@/components/shared/theme-switch";
import { useAuth } from "@/features/auth/auth-provider";

function AuthActions() {
  const { status } = useAuth();
  if (status === "unknown") return <div className="h-8 w-44" aria-hidden />; // reserve space: no layout shift
  // "unavailable" means a session probably exists but the server was unreachable: still offer the way back in.
  if (status === "authenticated" || status === "unavailable")
    return <Button asChild size="sm" className="rounded-full px-4"><Link href="/organizations">Open workspace</Link></Button>;
  return (
    <>
      <Button asChild variant="ghost" size="sm" className="hidden rounded-full px-4 sm:inline-flex"><Link href="/login">Sign in</Link></Button>
      <Button asChild size="sm" className="rounded-full px-4"><Link href="/register">Get started</Link></Button>
    </>
  );
}

/** Light/dark switch plus auth actions. Signed-in visitors get a way back into the workspace; anonymous ones get sign-in/sign-up. */
export function HeaderActions() {
  return (
    <>
      <ThemeSwitch />
      <AuthActions />
    </>
  );
}
