import { Database, KeyRound, Layers, Lock, ShieldCheck, UsersRound, Webhook } from "lucide-react";
import { siCloudinary, siExpress, siNextdotjs, siPostgresql, siPrisma, siReact, siReactquery, siRedis, siStripe, siTailwindcss, siTypescript, siZod, type SimpleIcon } from "simple-icons";
import { CountUp, Marquee, Reveal, Stagger, StaggerItem } from "@/components/motion";
import { FACTS } from "@/lib/marketing-content";
import { Section, SectionHeader } from "../primitives";

const POINTS = [
  { icon: ShieldCheck, title: "Permissions enforced on the server", body: "Hiding a button is a convenience. The API checks the role on every request, so a changed ID or a hand-made request gets nowhere." },
  { icon: KeyRound, title: "Sessions built for the browser", body: "Sign-in uses an access token plus a refresh token in an HttpOnly cookie that page scripts cannot read. Refreshing rotates the token." },
  { icon: Webhook, title: "Payments confirmed by Stripe", body: "An invoice turns paid from Stripe's signed notification, never from a browser redirect or a client-side flag." },
  { icon: UsersRound, title: "Clients stay outside", body: "Client contacts sign in separately and see only the projects you grant them, never your team's internal data." },
];

type Tech = { name: string; role: string; icon?: SimpleIcon };
const STACK: { group: string; items: Tech[] }[] = [
  { group: "Frontend", items: [
    { name: "Next.js", role: "App Router, server components", icon: siNextdotjs }, { name: "React", role: "Interface", icon: siReact }, { name: "TypeScript", role: "Types end to end", icon: siTypescript },
    { name: "Tailwind CSS", role: "Design tokens, light and dark", icon: siTailwindcss }, { name: "TanStack Query", role: "Server state", icon: siReactquery },
  ] },
  { group: "Backend", items: [
    { name: "Express", role: "REST API", icon: siExpress }, { name: "Prisma", role: "Type-safe data access", icon: siPrisma }, { name: "PostgreSQL", role: "Primary database", icon: siPostgresql },
    { name: "Zod", role: "Request validation", icon: siZod },
  ] },
  { group: "Infrastructure", items: [
    { name: "Redis", role: "Job queue storage", icon: siRedis }, { name: "BullMQ", role: "Background jobs" }, { name: "Stripe", role: "Card payments", icon: siStripe }, { name: "Cloudinary", role: "File storage", icon: siCloudinary },
  ] },
];

function Org({ name, items }: { name: string; items: string[] }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <p className="flex items-center gap-2 text-sm font-semibold"><Database className="size-4 text-muted-foreground" />{name}</p>
      <ul className="mt-3 space-y-1.5 text-xs text-muted-foreground">{items.map((i) => <li key={i} className="rounded-md bg-surface-muted px-2 py-1">{i}</li>)}</ul>
    </div>
  );
}

export function UnderTheHood() {
  return (
    <>
    <Section id="under-the-hood" labelledBy="hood-h">
      <SectionHeader id="hood-h" eyebrow="Under the hood" title="Each organization's data stays its own." lead="Multi-tenancy is a structural rule, not a setting: every record belongs to one organization, and the server checks that before it answers." />
      <div className="mt-12 grid items-stretch gap-8 lg:grid-cols-2">
        <Reveal className="h-full">
          <div aria-hidden className="flex h-full flex-col justify-center rounded-3xl border border-border bg-surface-muted p-5">
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
              <Org name="Acme Studio" items={["Projects", "Tasks", "Invoices"]} />
              <div className="flex flex-col items-center gap-1 text-muted-foreground"><span className="h-8 border-l border-dashed border-border-strong" /><span className="grid size-9 place-items-center rounded-full border border-border bg-surface"><Lock className="size-4" /></span><span className="h-8 border-l border-dashed border-border-strong" /></div>
              <Org name="Northwind Dev" items={["Projects", "Tasks", "Invoices"]} />
            </div>
            <p className="mt-4 text-center text-xs text-muted-foreground">A member of Acme Studio reaches Acme&apos;s records. Asking for Northwind&apos;s, even with a valid ID, is refused.</p>
          </div>
          <p className="sr-only">Diagram of two separate organizations. A member of one organization cannot read the other organization&apos;s projects, tasks or invoices.</p>
        </Reveal>
        <Stagger className="grid gap-4 sm:grid-cols-2">
          {POINTS.map((p) => (
            <StaggerItem key={p.title} className="rounded-2xl border border-border bg-surface p-5">
              <span className="grid size-10 place-items-center rounded-xl bg-primary-soft text-sidebar-active-foreground ring-1 ring-primary/20"><p.icon className="size-4" aria-hidden /></span>
              <h3 className="mt-3 text-sm font-semibold">{p.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{p.body}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </Section>

    <section id="stack" aria-labelledby="stack-h" className="scroll-mt-24 overflow-x-clip border-t border-border py-14 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6"><SectionHeader id="stack-h" center title="The stack" /></div>
      {/* The ticker is decorative (aria-hidden); the same facts are in the list below for screen readers. */}
      <Reveal className="mt-12">
        <Marquee duration={45} gapClassName="gap-14 pr-14 sm:gap-20 sm:pr-20" className="py-2">
          {STACK.flatMap((g) => g.items).map((t) => (
            <span key={t.name} className="flex items-center gap-3 whitespace-nowrap text-muted-foreground sm:gap-4">
              {t.icon ? <svg viewBox="0 0 24 24" aria-hidden className="size-[clamp(1.75rem,2.6vw,2.5rem)] shrink-0 fill-current"><path d={t.icon.path} /></svg> : <Layers aria-hidden className="size-[clamp(1.75rem,2.6vw,2.5rem)] shrink-0" />}
              <span className="text-[clamp(1.5rem,2.3vw,2rem)] font-semibold tracking-tight">{t.name}</span>
            </span>
          ))}
        </Marquee>
      </Reveal>
      <div className="sr-only">
        {STACK.map((g) => (
          <div key={g.group}>
            <h3>{g.group}</h3>
            <ul>{g.items.map((t) => <li key={t.name}>{t.name}: {t.role}</li>)}</ul>
          </div>
        ))}
      </div>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <dl className="reveal mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border md:grid-cols-4">
          {FACTS.map((f) => (
            <div key={f.label} className="bg-surface p-5 text-center">
              <dd className="font-display text-4xl font-semibold"><CountUp value={f.value} /></dd>
              <dt className="mt-1 text-sm text-muted-foreground">{f.label}</dt>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-center text-xs text-muted-foreground">Counted from the source repositories, November 2026.</p>
      </div>
    </section>
    </>
  );
}
