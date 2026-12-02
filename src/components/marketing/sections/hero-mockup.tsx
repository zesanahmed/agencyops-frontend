"use client";

import { useRef } from "react";
import { CircleCheck, MessageSquare } from "lucide-react";
import { DashboardMockup } from "../mockups/dashboard-mockup";
import { SampleFrame } from "../primitives";

const CHIPS = [
  {
    cls: "left-full -ml-16 top-[26%]",
    delay: "0s",
    depth: 1.2,
    icon: CircleCheck,
    tone: "bg-success-soft text-success",
    title: "INV-0042 paid",
    note: "Confirmed by Stripe",
  },
  {
    cls: "right-full -mr-22 top-[70%]",
    delay: "1.4s",
    depth: -1,
    icon: MessageSquare,
    tone: "bg-primary-soft text-sidebar-active-foreground",
    title: "Acme Corp commented",
    note: "Homepage v2",
  },
];

/** Product illustration that tilts toward the pointer (transform only; off for touch and reduced motion). */
export function HeroMockup() {
  const ref = useRef<HTMLDivElement>(null);
  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--rx", `${(-y * 4).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${(x * 6).toFixed(2)}deg`);
    el.style.setProperty("--px", `${(x * 10).toFixed(1)}px`);
    el.style.setProperty("--py", `${(y * 8).toFixed(1)}px`);
  };
  const reset = () =>
    ["--rx", "--ry", "--px", "--py"].forEach((v) =>
      ref.current?.style.removeProperty(v),
    );
  return (
    <div
      ref={ref}
      onPointerMove={move}
      onPointerLeave={reset}
      className="relative mx-auto mt-12 max-w-5xl [perspective:1400px]"
    >
      <div
        className="transition-transform duration-500 ease-out motion-reduce:transform-none"
        style={{
          transform: "rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg))",
        }}
      >
        <SampleFrame label="Illustration of the AgencyOps owner dashboard with sample data: project status, weekly activity and paid invoices.">
          <DashboardMockup />
        </SampleFrame>
        <p className="mt-3 text-center text-xs text-muted-foreground">
          Sample workspace · illustrative data
        </p>
      </div>
      <div aria-hidden className="pointer-events-none">
        {CHIPS.map((c) => (
          <div
            key={c.title}
            className={`absolute hidden w-max transition-transform duration-500 ease-out xl:block ${c.cls}`}
            style={{
              transform: `translate(calc(var(--px, 0px) * ${c.depth}), calc(var(--py, 0px) * ${c.depth}))`,
            }}
          >
            <div
              className="flex animate-float items-center gap-2.5 rounded-xl border border-border bg-surface px-3 py-2 text-left shadow-(--shadow-pop)"
              style={{ animationDelay: c.delay }}
            >
              <span
                className={`grid size-8 place-items-center rounded-lg ${c.tone}`}
              >
                <c.icon className="size-4" />
              </span>
              <span className="text-xs leading-tight">
                <span className="block font-semibold">{c.title}</span>
                <span className="text-muted-foreground">{c.note}</span>
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
