import type { Metadata } from "next";
import { Suspense } from "react";
import { MyWorkView } from "@/features/dashboard/my-work-view";

export const metadata: Metadata = { title: "My work" };

/** The greeting banner inside MyWorkView is the page's h1. */
export default function Page() {
  return <Suspense><MyWorkView /></Suspense>;
}
