"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/services/apiClient";
import { useAuth } from "@/context/AuthContext";
import DashboardTabs from "./DashboardTabs";
import CreatorPanel from "./CreatorPanel";
import FreelancerPanel from "./FreelancerPanel";
import BrandComingSoonPanel from "./BrandComingSoonPanel";
import {
  dashboardTabsFor,
  roleLabel,
  type DashboardRole,
  type DashboardTabId,
} from "@/lib/roles";
import type { DashboardData } from "@/types/dashboard";

export default function DashboardShell({
  user,
  role,
}: {
  user: { id: string; name: string; role: string };
  role: DashboardRole;
}) {
  const router = useRouter();
  const { logout } = useAuth();
  const tabs = useMemo(() => dashboardTabsFor(role), [role]);
  const [activeTab, setActiveTab] = useState<DashboardTabId>(
    tabs[0]?.id ?? "brand",
  );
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

  const handleLogout = async () => {
    await logout();
    router.push("/auth?tab=login");
    router.refresh();
  };

  const stats = data?.stats ?? {
    availableCampaigns: 0,
    openJobs: 0,
    activeAssignments: 0,
    totalEarnedInr: 0,
    rating: 0,
  };

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900 transition-colors duration-300 dark:bg-[#0A0B0F] dark:text-slate-100">
      <nav className="sticky top-0 z-40 border-b border-slate-200 bg-slate-50/50 backdrop-blur-md dark:border-[#242832] dark:bg-[#0A0B0F]/80">
        <div className="mx-auto max-w-7xl px-4">
          <div className="flex h-16 items-center justify-between">
            <Link
              href="/"
              className="font-display text-xl font-bold tracking-tighter text-sapphire-600 dark:text-sapphire-400"
            >
              InfluzWorld
            </Link>
            <div className="flex items-center gap-4">
              <span className="rounded-full border border-slate-200 bg-slate-200 px-3 py-1.5 text-[10px] font-medium uppercase tracking-wider text-slate-600 dark:border-[#242832] dark:bg-[#14161C] dark:text-slate-300">
                {roleLabel(user.role)}
              </span>
              <Link
                href="/dashboard/escrow"
                className="font-medium text-sapphire-600 hover:text-sapphire-500 dark:text-sapphire-400"
              >
                <span className="hidden sm:inline">Escrow & Payouts</span>
                <span className="sm:hidden">Escrow</span>
              </Link>
              <Link
                href="/dashboard/settings"
                className="font-medium text-sapphire-600 hover:text-sapphire-500 dark:text-sapphire-400"
              >
                Settings
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="font-medium text-red-400 hover:text-red-500"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8">
        <DashboardTabs tabs={tabs} activeTab={activeTab} onSelect={setActiveTab} />

        <div className="pt-8">
          {activeTab === "creator" ? (
            <CreatorPanel
              name={user.name}
              stats={stats}
              campaigns={data?.campaigns ?? []}
              assignments={data?.assignments ?? []}
              isLoading={isLoading}
            />
          ) : null}

          {activeTab === "freelancer" ? (
            <FreelancerPanel
              name={user.name}
              stats={stats}
              jobs={data?.jobs ?? []}
              assignments={data?.assignments ?? []}
              isLoading={isLoading}
            />
          ) : null}

          {activeTab === "brand" ? <BrandComingSoonPanel /> : null}
        </div>
      </main>
    </div>
  );
}
