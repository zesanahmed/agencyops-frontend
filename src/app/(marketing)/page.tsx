import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { Bento } from "@/components/marketing/sections/bento";
import { CtaBand } from "@/components/marketing/sections/cta-band";
import { Hero } from "@/components/marketing/sections/hero";
import { HowItWorks } from "@/components/marketing/sections/how-it-works";
import { PricingTeaser } from "@/components/marketing/sections/pricing-teaser";
import { ProblemChain } from "@/components/marketing/sections/problem-chain";
import { UnderTheHood } from "@/components/marketing/sections/under-the-hood";

// Interactive sections below the fold are split out of the first JS payload (still server-rendered).
const ProductTour = dynamic(() => import("@/components/marketing/sections/product-tour").then((m) => m.ProductTour));
const ClientBilling = dynamic(() => import("@/components/marketing/sections/client-billing").then((m) => m.ClientBilling));

export const metadata: Metadata = {
  title: { absolute: "AgencyOps — Operations for software agencies" },
  description: "Run delivery with teams, projects, sprints and tasks, then give clients a calm portal to follow progress, share files and pay invoices.",
  openGraph: { title: "AgencyOps — Operations for software agencies", description: "Delivery for your team, visibility and payments for your clients." },
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <ProblemChain />
      <Bento />
      <ProductTour />
      <ClientBilling />
      <UnderTheHood />
      <HowItWorks />
      <PricingTeaser />
      <CtaBand />
    </>
  );
}
