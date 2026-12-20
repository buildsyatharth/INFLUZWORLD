"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  dashboardTabsFor,
  roleLabel,
  type DashboardRole,
} from "@/lib/roles";

type SidebarProps = {
  activeSection: string;
  onSectionChange: (id: string) => void;
  role: DashboardRole;
  user: { id: string; name: string; role: string };
};

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", href: "/dashboard" },
  { id: "settings", label: "Settings", href: "/dashboard/settings" },
  { id: "escrow", label: "Escrow & Payouts", href: "/dashboard/escrow" },
] as const;

export default function Sidebar({
  activeSection,
  onSectionChange,
  role,
  user,
}: SidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { logout } = useAuth();

  const tabs = dashboardTabsFor(role);

  const handleLogout = async () => {
    await logout();
    router.push("/auth?tab=login");
    router.refresh();
  };

  const isSectionActive = (id: string) => activeSection === id;
  const isRouteActive = (href: string) => pathname === href;

  const handleSectionClick = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    const navItem = NAV_ITEMS.find((item) => item.id === id);
    if (navItem && navItem.href !== "/dashboard") {
      router.push(navItem.href);
    } else if (pathname !== "/dashboard") {
      router.push("/dashboard");
    }
    onSectionChange(id);
  };

  const badgeVariant =
    role === "both" ? "creator" : role;

  return (
    <aside
      className="fixed inset-y-0 left-0 z-50 w-64 bg-dashboard-surface-strong"
      aria-label="Dashboard navigation"
    >
      <div className="flex h-full flex-col">
        {/* Wordmark */}
        <div className="flex h-16 items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2">
            <span className="ds-gradient-text ds-headline">
              INFLUZWORLD
            </span>
          </Link>
        </div>

        {/* Role badge */}
        <div className="mx-6 mt-4 mb-8">
          <span className={`ds-badge ds-badge--${badgeVariant}`}>
            {roleLabel(user.role)}
          </span>
        </div>

        {/* Navigation links */}
        <nav className="flex-1 px-4 space-y-1" aria-label="Sections">
          {NAV_ITEMS.filter((item) => item.id !== "escrow" || role !== "brand").map((item) => {
            const isActive =
              item.id === "settings" || item.id === "escrow"
                ? isRouteActive(item.href)
                : isSectionActive(item.id);

            return (
              <button
                key={item.id}
                type="button"
                onClick={(e) => handleSectionClick(item.id, e)}
                aria-selected={isActive}
                className={`ds-nav-item flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? "ds-nav-item--active bg-dashboard-accent/10 text-dashboard-accent"
                    : "text-dashboard-text-muted hover:text-dashboard-text hover:bg-dashboard-surface"
                }`}
              >
                {item.label}
              </button>
            );
          })}

          {/* Role-based section links (Creator, Freelancer, Brand) */}
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={(e) => handleSectionClick(tab.id, e)}
              aria-selected={isSectionActive(tab.id)}
              className={`ds-nav-item flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-all duration-200 ${
                isSectionActive(tab.id)
                  ? "ds-nav-item--active bg-dashboard-accent/10 text-dashboard-accent"
                  : "text-dashboard-text-muted hover:text-dashboard-text hover:bg-dashboard-surface"
              }`}
            >
              {tab.label}
              {tab.soon ? (
                <span className="ml-auto rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-dashboard-text-dim">
                  Soon
                </span>
              ) : null}
            </button>
          ))}
        </nav>

        {/* Logout at bottom */}
        <div className="px-4 pb-8">
          <button
            type="button"
            onClick={handleLogout}
            className="ds-btn-ghost ds-btn-ghost--rose w-full"
          >
            Logout
          </button>
        </div>
      </div>
    </aside>
  );
}
