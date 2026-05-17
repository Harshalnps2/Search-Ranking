import type { Metadata } from "next";
import Link from "next/link";
import {
  Activity,
  BarChart3,
  ClipboardCheck,
  ClipboardList,
  FlaskConical,
  LineChart,
  Scale,
  SlidersHorizontal,
  WandSparkles
} from "lucide-react";
import "./globals.css";

export const metadata: Metadata = {
  title: "RISE Discovery Lab",
  description:
    "Intent-aware search, recommendations, and merchandiser elevation for premium activewear discovery."
};

const navItems = [
  { href: "/", label: "Search", icon: Activity },
  { href: "/stylist", label: "Stylist", icon: WandSparkles },
  { href: "/evaluation", label: "Evaluation", icon: Scale },
  { href: "/ab-test", label: "A/B Test", icon: FlaskConical },
  { href: "/audit", label: "Audit", icon: ClipboardCheck },
  { href: "/opportunities", label: "Opportunities", icon: ClipboardList },
  { href: "/merch", label: "Merch", icon: SlidersHorizontal },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/case-study", label: "Case Study", icon: LineChart }
];

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <div className="min-h-screen">
          <header className="sticky top-0 z-40 border-b border-border/80 bg-white/88 backdrop-blur">
            <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
              <Link href="/" className="flex min-w-0 items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-primary text-sm font-bold text-primary-foreground">
                  R
                </span>
                <span className="min-w-0">
                  <span className="block text-lg font-semibold leading-5 tracking-normal">
                    RISE Discovery Lab
                  </span>
                  <span className="block truncate text-sm text-muted-foreground">
                    Search, ranking, recommendations, and elevation
                  </span>
                </span>
              </Link>
              <nav className="flex flex-wrap gap-2">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="inline-flex h-10 items-center gap-2 rounded-md border border-border bg-white px-3 text-sm font-medium text-foreground transition hover:border-primary/40 hover:text-primary"
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </div>
          </header>
          <main>{children}</main>
        </div>
      </body>
    </html>
  );
}
