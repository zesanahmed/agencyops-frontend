import type { Metadata } from "next";
import { PortalDashboard } from "@/features/portal/portal-dashboard";

export const metadata: Metadata = {
  title: "Overview · Client portal",
  robots: { index: false },
};

/** The greeting banner inside PortalDashboard is the page's h1. */
export default function PortalHomePage() {
  return <PortalDashboard />;
}
