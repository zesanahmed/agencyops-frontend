import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import localFont from "next/font/local";
import { Providers } from "@/components/providers";
import { SESSION_HINT_SCRIPT } from "@/lib/auth/session-flag";
import { THEME_INIT_SCRIPT } from "@/lib/theme/theme-store";
import "./globals.css";

// Playfair Display (serif display: h1/h2, greeting, hero, KPI numbers), self-hosted from the @fontsource-variable package.
// It has no tabular figures: money columns and counting numbers use Geist (`tabular-nums`).
const playfair = localFont({
  src: "../../node_modules/@fontsource-variable/playfair-display/files/playfair-display-latin-wght-normal.woff2",
  variable: "--font-playfair",
  weight: "400 900",
  adjustFontFallback: "Times New Roman",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "AgencyOps — Operations for software agencies",
    template: "%s · AgencyOps",
  },
  description:
    "AgencyOps brings organizations, teams, projects, sprints and tasks into one calm workspace for small software agencies.",
  openGraph: {
    type: "website",
    siteName: "AgencyOps",
    title: "AgencyOps — Operations for software agencies",
    description:
      "One workspace for teams, projects, sprints and tasks — built for small software agencies.",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f6fb" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0b12" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable} ${playfair.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: SESSION_HINT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
