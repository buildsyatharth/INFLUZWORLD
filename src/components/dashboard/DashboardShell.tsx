"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { Bell, Menu, Moon, Plus, Search, Sun } from "lucide-react";
import { api } from "@/services/apiClient";
import { useTheme } from "@/context/ThemeContext";
import Sidebar from "./Sidebar";
import CreatorPanel from "./CreatorPanel";
import FreelancerPanel from "./FreelancerPanel";
import BrandPanel from "./BrandPanel";
import { dashboardTabsFor, type DashboardRole } from "@/lib/roles";
import type { DashboardData } from "@/types/dashboard";

const TODAY_LABEL = new Intl.DateTimeFormat("en-IN", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
}).format(new Date());

function subscribeNoop() {
  return () => undefined;
}

/**
 * Shared dashboard layout shell inheriting the exact landing page background tokens.
 * Features a closed-by-default collapsible hamburger sidebar and icon-only theme toggle.
 */
export default function DashboardShell({
  user,
  role,
  children,
}: {
  user: { id: string; name: string; role: string };
  role: DashboardRole;
  children?: React.ReactNode;
}) {
  const { resolvedTheme, toggleThemeWithWipe } = useTheme();
  const mounted = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );
  const isDark = mounted ? resolvedTheme === "dark" : true;

  const tabs = useMemo(() => dashboardTabsFor(role), [role]);
  const defaultSection =
    role === "freelancer" ? "freelancer" : tabs[0]?.id ?? "brand";

  const [activeSection, setActiveSection] = useState<string>(defaultSection);
  const [sectionSignal, setSectionSignal] = useState<{ id: string; seq: number }>({
    id: defaultSection,
    seq: 0,
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api<DashboardData>("/dashboard")
      .then(({ data: payload }) => {
        if (active) setData(payload);
      })
      .catch(() => {
        if (active) setData(null);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const stats = data?.stats ?? {
    availableCampaigns: 0,
    openJobs: 0,
    activeAssignments: 0,
    totalEarnedInr: 0,
    rating: 0,
  };

  const effectiveSection =
    activeSection === "dashboard" ? defaultSection : activeSection;

  const isFreelancerView =
    effectiveSection === "freelancer" ||
    effectiveSection === "open-briefs" ||
    effectiveSection === "active-gigs" ||
    effectiveSection === "sla-queue" ||
    effectiveSection === "portfolio" ||
    (role === "freelancer" && !children);

  const isCreatorView =
    !isFreelancerView &&
    (effectiveSection === "creator" ||
      effectiveSection === "briefs" ||
      effectiveSection === "post-brief" ||
      effectiveSection === "find-freelancers" ||
      effectiveSection === "inquiries" ||
      effectiveSection === "messages" ||
      role === "creator");

  const roleTheme = isFreelancerView
    ? "freelancer"
    : isCreatorView
      ? "creator"
      : "brand";

  const fireSignal = (id: string) => {
    setSectionSignal((prev) => ({ id, seq: prev.seq + 1 }));
  };

  const handleSectionChange = (id: string) => {
    setActiveSection(id);
    fireSignal(id);
  };

  const handleThemeToggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    toggleThemeWithWipe({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
  };

  const pageTitle = isFreelancerView
    ? "Workspace"
    : isCreatorView
      ? "Creator Command"
      : "Brand Overview";

  const pageSubtitle = isFreelancerView
    ? `${TODAY_LABEL} · Direct orders & 48h video editing SLA`
    : isCreatorView
      ? `${TODAY_LABEL} · Brand deals, content delivery & talent squad`
      : `${TODAY_LABEL} · Active brand campaigns & briefs`;

  const primaryCtaLabel = isFreelancerView
    ? "Submit Edit"
    : isCreatorView
      ? "Submit Content"
      : "New Campaign";

  const handlePrimaryCta = () => {
    if (isFreelancerView) {
      fireSignal("submit-edit");
    } else if (isCreatorView) {
      fireSignal("submit-content");
    } else {
      fireSignal("brand");
    }
  };

  const mainContent = children ?? (
    <>
      {isFreelancerView ? (
        <FreelancerPanel
          name={user.name}
          searchQuery={searchQuery}
          sectionSignal={sectionSignal}
        />
      ) : isCreatorView ? (
        <CreatorPanel
          name={user.name}
          stats={stats}
          campaigns={data?.campaigns ?? []}
          assignments={data?.assignments ?? []}
          searchQuery={searchQuery}
          isLoading={isLoading}
          sectionSignal={sectionSignal}
        />
      ) : (
        <BrandPanel
          stats={stats}
          campaigns={data?.campaigns ?? []}
          isLoading={isLoading}
        />
      )}
    </>
  );

  return (
    <div
      data-role-theme={roleTheme}
      className="dash-editorial min-h-screen bg-[var(--iw-bg)] text-[var(--iw-text)]"
    >
      <Sidebar
        activeSection={activeSection}
        onSectionChange={handleSectionChange}
        role={role}
        user={user}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Full-width layout — sidebar is closed by default for maximum Bento room */}
      <div className="min-h-screen">
        <header
          className="sticky top-0 z-30 border-b-2 border-[#082567]/15 backdrop-blur-md dark:border-[#082567]/35"
          style={{ backgroundColor: "var(--iw-nav-bg)" }}
        >
          <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3.5">
              {/* Always-available 3-dash hamburger button */}
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open navigation menu"
                aria-expanded={sidebarOpen}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-[var(--iw-border)] bg-[var(--iw-surface)] text-[#082567] transition-colors hover:border-[var(--accent-border)] dark:text-white"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>

              <div className="min-w-0">
                <h1 className="truncate text-2xl font-extrabold tracking-tight text-[#082567] dark:text-white sm:text-3xl">
                  {pageTitle}
                </h1>
                <p className="hidden truncate text-xs font-medium text-[var(--iw-muted)] sm:block">
                  {pageSubtitle}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
              {!children && (isCreatorView || isFreelancerView) && (
                <div className="relative hidden md:block">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--iw-muted)]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={
                      isFreelancerView
                        ? "Search orders or briefs..."
                        : "Search brand deals or talent..."
                    }
                    aria-label="Search workspace"
                    className="h-10 w-52 rounded-full border-2 border-[var(--iw-border)] bg-[var(--iw-surface)] pl-10 pr-4 text-sm font-medium text-[var(--iw-text)] placeholder:text-[var(--iw-muted)] focus:border-[var(--accent-border)] focus:outline-none xl:w-64"
                  />
                </div>
              )}

              {/* Icon-only Light / Dark Theme Toggle */}
              <button
                type="button"
                onClick={handleThemeToggle}
                aria-label="Toggle theme"
                title={isDark ? "Switch to light mode" : "Switch to dark mode"}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-[var(--iw-border)] bg-[var(--iw-surface)] p-2.5 text-[#082567] transition-colors hover:border-[var(--accent-border)] dark:text-white"
              >
                {isDark ? (
                  <Sun className="h-[18px] w-[18px]" aria-hidden="true" />
                ) : (
                  <Moon className="h-[18px] w-[18px]" aria-hidden="true" />
                )}
              </button>

              {!children && (isCreatorView || isFreelancerView) && (
                <button
                  type="button"
                  onClick={() => fireSignal("notifications")}
                  aria-label="Open notifications"
                  className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-[var(--iw-border)] bg-[var(--iw-surface)] text-[#082567] transition-colors hover:border-[var(--accent-border)] dark:text-white"
                >
                  <Bell className="h-[18px] w-[18px]" aria-hidden="true" />
                  <span
                    className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full"
                    style={{ backgroundColor: "var(--dash-accent)" }}
                    aria-hidden="true"
                  />
                </button>
              )}

              {!children && (isCreatorView || isFreelancerView) && (
                <button
                  type="button"
                  onClick={handlePrimaryCta}
                  className="inline-flex h-10 items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-bold text-white transition-colors hover:opacity-95"
                  style={{ backgroundColor: "var(--dash-accent)" }}
                >
                  <Plus className="h-4 w-4" strokeWidth={2.6} aria-hidden="true" />
                  <span className="hidden sm:inline">{primaryCtaLabel}</span>
                  <span className="sm:hidden">New</span>
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Main 12-Column Bento Container */}
        <main className="mx-auto max-w-[1440px] space-y-6 p-6 lg:p-8">
          {mainContent}
        </main>
      </div>
    </div>
  );
}
