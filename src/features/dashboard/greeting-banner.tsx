import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { attention, greetingFor } from "./dashboard-metrics";

const LINK =
  "underline decoration-primary decoration-2 underline-offset-4 hover:decoration-foreground";

/** The one gradient surface on the dashboard (Plan rule 11). Text stays on `foreground`, which is contrast-checked on both aurora ends. */
// export function GreetingBanner({
//   name,
//   hour,
//   organizationId,
//   overdueTasks,
//   overdueInvoices,
//   ready,
//   action,
// }: {
//   name: string;
//   hour: number;
//   organizationId: string;
//   overdueTasks: number;
//   overdueInvoices: number;
//   ready: boolean;
//   action?: React.ReactNode;
// }) {
//   const a = attention(overdueTasks, overdueInvoices);
//   const base = `/organizations/${organizationId}`;
//   return (
//     <div className="flex flex-col gap-4 rounded-2xl bg-linear-to-r from-aurora-from to-aurora-to p-6 text-foreground sm:flex-row sm:items-center sm:justify-between sm:p-7">
//       <div className="min-w-0">
//         <h1 className="text-title font-semibold" suppressHydrationWarning>
//           {greetingFor(hour)}
//           {name ? `, ${name}` : ""}
//         </h1>
//         <div className="mt-1 min-h-6 text-sm sm:text-base">
//           {!ready ? (
//             <Skeleton className="h-5 w-72 max-w-full" />
//           ) : a.parts.length === 0 ? (
//             <p>You&apos;re all caught up.</p>
//           ) : (
//             <p>
//               {a.parts.map((p, i) => (
//                 <span key={p.key}>
//                   {i > 0 ? " and " : ""}
//                   <Link
//                     href={
//                       p.key === "tasks"
//                         ? `${base}/projects`
//                         : `${base}/invoices?status=OPEN`
//                     }
//                     className={LINK}
//                   >
//                     {p.text}
//                   </Link>
//                 </span>
//               ))}{" "}
//               {a.verb} you today.
//             </p>
//           )}
//         </div>
//       </div>
//       {action ? <div className="shrink-0">{action}</div> : null}
//     </div>
//   );
// }

export function GreetingBanner({
  name,
  hour,
  organizationId,
  overdueTasks,
  overdueInvoices,
  ready,
  action,
}: {
  name: string;
  hour: number;
  organizationId: string;
  overdueTasks: number;
  overdueInvoices: number;
  ready: boolean;
  action?: React.ReactNode;
}) {
  const a = attention(overdueTasks, overdueInvoices);
  const base = `/organizations/${organizationId}`;
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl bg-linear-to-r from-aurora-from to-aurora-to px-4 py-3 text-foreground sm:px-5 sm:py-3.5 lg:py-4">
      <div className="min-w-0 flex-1">
        <h1
          className="text-title text-lg! leading-tight font-semibold tracking-tight sm:text-xl! lg:text-2xl!"
          suppressHydrationWarning
        >
          {greetingFor(hour)}
          {name ? `, ${name}` : ""}
        </h1>
        <div className="mt-0.5 min-h-5 text-[13px] leading-5 sm:text-sm">
          {!ready ? (
            <Skeleton className="h-4 w-60 max-w-full" />
          ) : a.parts.length === 0 ? (
            <p>You&apos;re all caught up.</p>
          ) : (
            <p>
              {a.parts.map((p, i) => (
                <span key={p.key}>
                  {i > 0 ? " and " : ""}
                  <Link
                    href={
                      p.key === "tasks"
                        ? `${base}/projects`
                        : `${base}/invoices?status=OPEN`
                    }
                    className={LINK}
                  >
                    {p.text}
                  </Link>
                </span>
              ))}{" "}
              {a.verb} you today.
            </p>
          )}
        </div>
      </div>
      {action ? (
        <div className="shrink-0 [&_a]:h-8 [&_a]:px-3 [&_a]:text-[13px] [&_button]:h-8 [&_button]:px-3 [&_button]:text-[13px] sm:[&_a]:h-9 sm:[&_a]:px-3.5 sm:[&_button]:h-9 sm:[&_button]:px-3.5">
          {action}
        </div>
      ) : null}
    </div>
  );
}
