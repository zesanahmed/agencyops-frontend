import { PageTransition } from "@/components/motion";

/** A template re-mounts on every navigation inside the organization, so pages ease in (opacity + 8px rise, CSS only). */
export default function OrganizationTemplate({ children }: { children: React.ReactNode }) {
  return <PageTransition>{children}</PageTransition>;
}
