"use client";

import { useQuery } from "@tanstack/react-query";
import { useOrg } from "@/features/organizations/org-context";
import { activityApi, clientApi, invoiceApi } from "@/lib/api/services";
import { qk } from "@/lib/query-keys";
import { useAuthStore } from "@/stores/auth-store";

/** Most recent N records: enough for the dashboard figures, never a full scan. */
export const ACTIVITY_LIMIT = 100;
export const INVOICE_LIMIT = 100;
const CLIENT_LIMIT = 100;

const useAuthed = () => useAuthStore((s) => s.status === "authenticated");

/** Each hook only fires when the caller's role may read that resource, and shares its cache between the widgets that use it. */
export function useDashboardInvoices() {
  const { organizationId: o, can } = useOrg();
  const authed = useAuthed();
  const allowed = can("invoice:read");
  const q = useQuery({ queryKey: qk.invoices(o, { limit: INVOICE_LIMIT, scope: "dashboard" }), queryFn: () => invoiceApi.list(o, { limit: INVOICE_LIMIT }), enabled: authed && allowed });
  return { ...q, allowed };
}

export function useDashboardActivity() {
  const { organizationId: o, can } = useOrg();
  const authed = useAuthed();
  const allowed = can("activity:read");
  const q = useQuery({ queryKey: [...qk.org(o), "activity", { limit: ACTIVITY_LIMIT, scope: "dashboard" }], queryFn: () => activityApi.list(o, { limit: ACTIVITY_LIMIT }), enabled: authed && allowed });
  return { ...q, allowed };
}

export function useDashboardClients(enabled: boolean) {
  const { organizationId: o, can } = useOrg();
  const authed = useAuthed();
  return useQuery({ queryKey: qk.clients(o, { limit: CLIENT_LIMIT, scope: "dashboard" }), queryFn: () => clientApi.list(o, { limit: CLIENT_LIMIT }), enabled: authed && enabled && can("client:read") });
}
