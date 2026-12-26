"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Clock,
  Compass,
  FilePlus2,
  FolderKanban,
  Heart,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Settings,
  ShieldCheck,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import type { DashboardRole } from "@/lib/roles";

type NavItem = {
  id: string;
  label: string;
  href?: string;
  badge?: string;
  Icon: LucideIcon;
};

const CREATOR_NAV: readonly NavItem[] = [
  { id: "creator", label: "Overview", href: "/dashboard/creator", Icon: LayoutDashboard },
  { id: "briefs", label: "Brand Deals", Icon: FolderKanban },
  { id: "submit-content", label: "Submit Content", Icon: FilePlus2 },
  { id: "escrow", label: "Payments", href: "/dashboard/escrow", Icon: ShieldCheck },
  { id: "find-freelancers", label: "My Squad", Icon: Heart },
  { id: "messages", label: "Messages", Icon: MessageSquare },
] as const;

const FREELANCER_NAV: readonly NavItem[] = [
  { id: "freelancer", label: "Overview", href: "/dashboard/freelancer", Icon: LayoutDashboard },
  { id: "active-gigs", label: "Active Orders", Icon: FolderKanban },
  { id: "open-briefs", label: "Open Briefs", Icon: Compass },
  { id: "sla-queue", label: "48h SLA Queue", badge: "48h", Icon: Clock },
  { id: "portfolio", label: "Earnings", Icon: Wallet },
  { id: "messages", label: "Messages", Icon: MessageSquare },
] as const;

const BRAND_NAV: readonly NavItem[] = [
  { id: "brand", label: "Overview", href: "/dashboard/brand", Icon: LayoutDashboard },
  { id: "escrow", label: "Payments", href: "/dashboard/escrow", Icon: ShieldCheck },
  { id: "settings", label: "Settings", href: "/dashboard/settings", Icon: Settings },
] as const;

type SidebarProps = {
  activeSection: string;
  onSectionChange: (id: string) => void;
  role: DashboardRole;
  user: { id: string; name: string; role: string };
  open: boolean;
  onClose: () => void;
};

/**
 * Collapsible slide-out drawer sidebar (w-[260px]) controlled by the header Menu button.
 * Auto-closes on link click, backdrop click, or Escape key press.
 */
export default function Sidebar({
  activeSection,
  onSectionChange,
  role,
  user,
  open,
  onClose,
}: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuth();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const isFreelancer = role === "freelancer";
  const isCreator = role === "creator" || role === "both";
  const navItems = isFreelancer
    ? FREELANCER_NAV
    : isCreator
      ? CREATOR_NAV
      : BRAND_NAV;

  const roleBadge = isFreelancer
    ? "FREELANCER"
    : isCreator
      ? "CREATOR"
      : "BRAND";

  const displayName =
    user.name && user.name !== "there"
      ? user.name
      : isFreelancer
        ? "Siddharth Nair"
        : isCreator
          ? "Rohan Verma"
          : "Brand Partner";

  const initials =
    displayName
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "IZ";

  const resolvedActive =
    activeSection === "dashboard"
      ? isFreelancer
        ? "freelancer"
        : isCreator
          ? "creator"
          : "brand"
      : activeSection;

  const handleSelect = (item: NavItem) => {
    onSectionChange(item.id);
    if (item.href && item.href !== pathname) {
      router.push(item.href);
    }
    onClose();
  };

  const handleSignOut = async () => {
    onClose();
    await logout();
    router.push("/auth?tab=login");
    router.refresh();
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Dashboard navigation"
        >
          {/* Blurred backdrop overlay — closes on outside click */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Slide-in sidebar panel */}
          <motion.aside
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-full w-[260px] max-w-[85vw] flex-col border-r-2 border-[#082567]/15 bg-[var(--iw-surface)] text-[var(--iw-body)] shadow-2xl dark:border-[#082567]/35"
          >
            {/* Brand Lockup + Close Button */}
            <div className="flex h-20 items-center justify-between border-b-2 border-[#082567]/15 px-5 dark:border-[#082567]/35">
              <Link
                href="/"
                onClick={onClose}
                className="inline-flex items-center gap-2.5"
              >
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#082567] p-1">
                  <Image
                    src="/logo.png"
                    alt="InfluZWorld"
                    width={28}
                    height={28}
                    className="h-7 w-7 rounded-lg object-contain"
                  />
                </span>
                <span className="flex flex-col leading-none">
                  <span className="text-[17px] font-extrabold tracking-tight text-[#082567] dark:text-white">
                    InfluZWorld
                  </span>
                  <span
                    className="mt-1 inline-flex w-fit items-center rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em]"
                    style={{
                      backgroundColor: "var(--dash-accent-soft)",
                      color: "var(--dash-accent)",
                    }}
                  >
                    {roleBadge}
                  </span>
                </span>
              </Link>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close navigation menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[var(--iw-border)] bg-[var(--iw-surface-alt)] text-[#082567] transition-colors hover:border-[var(--accent-border)] dark:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Primary Navigation */}
            <nav
              aria-label="Dashboard navigation"
              className="flex-1 space-y-1 overflow-y-auto px-3.5 py-5"
            >
              <p className="mb-2.5 px-3 text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--iw-muted)]">
                Workspace
              </p>
              {navItems.map((item) => {
                const Icon = item.Icon;
                const active =
                  resolvedActive === item.id ||
                  Boolean(item.href && pathname === item.href && resolvedActive === item.id);

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item)}
                    aria-current={active ? "page" : undefined}
                    className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition-colors ${
                      active
                        ? "bg-[var(--dash-accent-soft)] text-[var(--dash-accent)] ring-2 ring-[var(--accent-border)]"
                        : "text-[var(--iw-body)] hover:bg-[var(--iw-surface-alt)] hover:text-[#082567] dark:hover:text-white"
                    }`}
                  >
                    <Icon
                      className={`h-[18px] w-[18px] shrink-0 ${
                        active ? "text-[var(--dash-accent)]" : "text-[var(--iw-muted)]"
                      }`}
                      strokeWidth={active ? 2.4 : 2}
                      aria-hidden="true"
                    />
                    <span className="truncate">{item.label}</span>
                    {item.badge && (
                      <span
                        className="ml-auto rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tabular-nums"
                        style={{
                          backgroundColor: active
                            ? "var(--dash-accent)"
                            : "var(--dash-accent-soft)",
                          color: active ? "#FFFFFF" : "var(--dash-accent)",
                        }}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}

              <div className="pt-5">
                <p className="mb-2.5 px-3 text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--iw-muted)]">
                  Account
                </p>
                <Link
                  href="/dashboard/settings"
                  onClick={onClose}
                  className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                    pathname === "/dashboard/settings"
                      ? "bg-[var(--dash-accent-soft)] text-[var(--dash-accent)] ring-2 ring-[var(--accent-border)]"
                      : "text-[var(--iw-body)] hover:bg-[var(--iw-surface-alt)] hover:text-[#082567] dark:hover:text-white"
                  }`}
                >
                  <Settings
                    className="h-[18px] w-[18px] shrink-0 text-[var(--iw-muted)]"
                    aria-hidden="true"
                  />
                  <span>Settings</span>
                </Link>
              </div>
            </nav>

            {/* Bottom Profile Card & Sign Out */}
            <div className="border-t-2 border-[#082567]/15 p-4 dark:border-[#082567]/35">
              <div className="flex items-center gap-3 rounded-xl border-2 border-[var(--iw-border)] bg-[var(--iw-surface-alt)] p-2.5">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#082567] text-xs font-extrabold text-white">
                  {initials}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-[#082567] dark:text-white">
                    {displayName}
                  </p>
                  <p className="truncate text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--iw-muted)]">
                    {roleBadge} · Demo
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSignOut}
                className="mt-2.5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border-2 border-[var(--iw-border)] bg-[var(--iw-surface)] text-sm font-semibold text-[var(--iw-body)] transition-colors hover:border-[var(--accent-border)] hover:text-[#082567] dark:hover:text-white"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Sign out
              </button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
