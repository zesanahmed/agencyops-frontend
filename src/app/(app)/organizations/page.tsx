import type { Metadata } from "next";
import { SiteHeader } from "@/components/marketing/site-header";
import { PageHeader } from "@/components/shared/page-header";
import { OrganizationList } from "@/features/organizations/organization-list";
import { CreateOrganizationDialog } from "@/features/organizations/create-organization-dialog";

export const metadata: Metadata = { title: "Organizations" };

export default function OrganizationsPage() {
  return (
    <div className="min-h-dvh">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-surface focus:px-3 focus:py-2">Skip to content</a>
      <SiteHeader />
      <main id="main" className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <PageHeader title="Your organizations" description="Choose a workspace to continue. Roles are per organization." actions={<CreateOrganizationDialog />} />
        <OrganizationList />
      </main>
    </div>
  );
}
