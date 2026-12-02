import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Small pill that labels a section ("The problem", "How it works"). */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-muted-foreground", className)}>
      <span className="size-1.5 rounded-full bg-primary" aria-hidden />
      {children}
    </span>
  );
}

export function SectionHeader({ id, eyebrow, title, lead, center }: { id: string; eyebrow?: string; title: ReactNode; lead?: ReactNode; center?: boolean }) {
  return (
    <div className={cn("reveal max-w-2xl space-y-4", center && "mx-auto text-center")}>
      {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
      <h2 id={id} className="font-display text-[clamp(1.875rem,3.4vw,2.75rem)] font-semibold leading-[1.1] tracking-[-0.015em]">{title}</h2>
      {lead ? <p className="max-w-[62ch] text-lg text-muted-foreground">{lead}</p> : null}
    </div>
  );
}

/** Wrapper that gives every section the same width and rhythm. */
export function Section({ id, labelledBy, className, children }: { id?: string; labelledBy: string; className?: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={cn("scroll-mt-24 overflow-x-clip border-t border-border py-14 sm:py-20 lg:py-24", className)}>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">{children}</div>
    </section>
  );
}

/** Marks a decorative product illustration: the data in it is sample data, hidden from assistive tech. */
export function SampleFrame({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <figure className={cn("relative", className)}>
      <div aria-hidden>{children}</div>
      <figcaption className="sr-only">{label}</figcaption>
    </figure>
  );
}

export function SampleBadge({ className }: { className?: string }) {
  return <span className={cn("rounded-full border border-border bg-surface-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground", className)}>Sample data</span>;
}

/** Headline split into words that rise in one after another (pure CSS: no JS, no flash of hidden text for crawlers). */
export function WordReveal({ text, underline }: { text: string; underline?: string }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((w, i) => (
        <span key={`${w}-${i}`}>
          <span className="inline-block animate-word-in" style={{ animationDelay: `${i * 45}ms` }}>
            {w}
          </span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
      {underline ? (
        <>
          {" "}
          <span className="relative inline-block whitespace-nowrap">
            <span className="inline-block animate-word-in" style={{ animationDelay: `${words.length * 45}ms` }}>{underline}</span>
            <span aria-hidden className="absolute -bottom-1 left-0 h-[0.09em] w-full origin-left rounded-full bg-primary animate-draw" />
          </span>
        </>
      ) : null}
    </>
  );
}
