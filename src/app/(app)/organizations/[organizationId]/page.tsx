import type { Metadata } from "next";
import { Suspense } from "react";
import { Overview } from "@/features/dashboard/overview";

export const metadata: Metadata = { title: "Overview" };

/** The greeting banner inside `Overview` is the page's h1. */
export default function OverviewPage() {
  return (
    <Suspense>
      <Overview />
    </Suspense>
  );
}
