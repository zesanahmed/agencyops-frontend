import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { InvoiceStatusBadge } from "@/features/invoices/invoice-status-badge";
import { formatCalendarDate } from "@/lib/format";
import { formatMoney } from "@/lib/money";
import type { Invoice } from "@/types/domain";
import { DashCard } from "./dash-card";
import { isInvoiceOverdue } from "./dashboard-metrics";

/** An unpaid invoice past its due day reads "Overdue" (danger + icon); every other status keeps the app-wide badge. */
function StatusCell({ invoice, now }: { invoice: Invoice; now: number }) {
  if (isInvoiceOverdue(invoice, now)) return <Badge tone="danger"><AlertTriangle className="size-3" aria-hidden />Overdue</Badge>;
  return <InvoiceStatusBadge status={invoice.status} />;
}

export function RecentInvoicesCard({ organizationId, invoices, clientNames, now }: { organizationId: string; invoices: Invoice[]; clientNames: Map<string, string>; now: number }) {
  const base = `/organizations/${organizationId}/invoices`;
  return (
    <DashCard id="invoices-h" title="Recent invoices" action={<Link href={base} className="text-sm font-medium text-primary hover:underline">View all</Link>}>
      <div className="-mx-5 overflow-x-auto px-5">
        <table className="w-full min-w-[34rem] text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs text-muted-foreground">
              <th scope="col" className="pb-2 pr-3 font-normal">Invoice</th>
              <th scope="col" className="pb-2 pr-3 font-normal">Client</th>
              <th scope="col" className="pb-2 pr-3 font-normal">Due</th>
              <th scope="col" className="pb-2 pr-3 text-right font-normal">Amount</th>
              <th scope="col" className="pb-2 text-right font-normal">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {invoices.map((i) => {
              const client = clientNames.get(i.clientId);
              return (
                <tr key={i.id}>
                  <td className="py-3 pr-3"><Link href={`${base}/${i.id}`} className="font-mono font-semibold hover:underline">{i.number}</Link></td>
                  <td className="py-3 pr-3">{client ? <span className="flex items-center gap-2"><Avatar name={client} size="sm" className="rounded-md" /><span className="truncate">{client}</span></span> : <span className="text-muted-foreground">—</span>}</td>
                  <td className="whitespace-nowrap py-3 pr-3 text-muted-foreground">{formatCalendarDate(i.dueDate)}</td>
                  <td className="whitespace-nowrap py-3 pr-3 text-right font-semibold tabular-nums">{formatMoney(i.totalCents, i.currency)}</td>
                  <td className="py-3 text-right"><StatusCell invoice={i} now={now} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </DashCard>
  );
}
