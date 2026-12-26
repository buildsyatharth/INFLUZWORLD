"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Briefcase,
  Calculator,
  FileText,
  HelpCircle,
  Home,
  LayoutDashboard,
  Lock,
  LogIn,
  Menu,
  ShieldCheck,
  Store,
  Users,
  Workflow,
} from "lucide-react";
import ThemeToggle from "@/components/ui/ThemeToggle";
import AppSidebar, {
  type SidebarNavGroup,
} from "@/components/navigation/AppSidebar";

const NAV_LINKS = [
  { label: "The Math", href: "/#the-math" },
  { label: "Marketplace", href: "/#marketplace" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "Team", href: "/#team" },
  { label: "FAQ", href: "/#faq" },
] as const;

const LANDING_SIDEBAR_GROUPS: readonly SidebarNavGroup[] = [
  {
    heading: "Explore",
    items: [
      { id: "home", label: "Home", href: "/", Icon: Home },
      { id: "math", label: "The Math", href: "/#math", Icon: Calculator },
      { id: "marketplace", label: "Marketplace", href: "/#marketplace", Icon: Store },
      { id: "how-it-works", label: "How It Works", href: "/#how-it-works", Icon: Workflow },
      { id: "team", label: "Team", href: "/#team", Icon: Users },
      { id: "faq", label: "FAQ", href: "/#faq", Icon: HelpCircle },
    ],
  },
  {
    heading: "App Dashboards",
    items: [
      { id: "creator-dash", label: "Creator Dashboard", href: "/dashboard/creator", Icon: LayoutDashboard },
      { id: "freelancer-dash", label: "Freelancer Dashboard", href: "/dashboard/freelancer", Icon: Briefcase },
      { id: "auth", label: "Join / Sign In", href: "/auth", Icon: LogIn },
    ],
  },
  {
    heading: "Legal",
    items: [
      { id: "terms", label: "Terms", href: "/terms", Icon: FileText },
      { id: "privacy", label: "Privacy", href: "/privacy", Icon: Lock },
      { id: "escrow-policy", label: "Escrow Policy", href: "/escrow-policy", Icon: ShieldCheck },
    ],
  },
] as const;

export default function LandingNav() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <>
      <AppSidebar
        variant="landing"
        groups={LANDING_SIDEBAR_GROUPS}
        drawerOpen={sidebarOpen}
        onCloseDrawer={() => setSidebarOpen(false)}
      />

      <header className="sticky top-0 z-40 border-b-2 border-[var(--iw-border)] bg-[var(--iw-nav-bg)] backdrop-blur-md">
        <div className="mx-auto flex h-[74px] max-w-[1240px] items-center justify-between gap-4 px-6 md:px-10">
          <div className="flex shrink-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation sidebar"
              title="Open menu"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-[var(--iw-border)] bg-[var(--iw-surface)] text-[var(--iw-text)] shadow-[2px_2px_0px_#082567] transition-all hover:border-[#2EF2C9] hover:text-[var(--iw-accent-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2EF2C9]"
            >
              <Menu className="h-5 w-5" strokeWidth={2.3} aria-hidden="true" />
            </button>

            <Link href="/" className="group inline-flex shrink-0 items-center gap-2.5">
              <Image
                src="/logo.png"
                alt="InfluZWorld logo"
                width={36}
                height={36}
                priority
                className="h-9 w-9 rounded-xl border border-[var(--iw-border)] bg-black p-1 object-contain transition-transform duration-200 group-hover:scale-105"
              />
              <span className="text-lg font-bold tracking-[-0.03em] text-[var(--iw-text)]">
                InfluZWorld
              </span>
            </Link>
          </div>

          <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm font-semibold text-[var(--iw-muted)] transition-colors hover:text-[var(--iw-accent-text)]"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2.5">
            <ThemeToggle />
            <Link
              href="/auth"
              className="inline-flex h-10 shrink-0 items-center rounded-full border-2 border-[#0E1117] bg-[#2EF2C9] px-5 text-sm font-bold text-[#0E1117] shadow-[3px_3px_0px_#082567] transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[5px_5px_0px_#082567] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2EF2C9]"
            >
              Join now
            </Link>
          </div>
        </div>
      </header>
    </>
  );
}
