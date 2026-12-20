"use client";

import { useEffect, useMemo, useState } from "react";
import { api } from "@/services/apiClient";
import { useAuth } from "@/context/AuthContext";
import Sidebar from "./Sidebar";
import CursorGlow from "./CursorGlow";
import EmptyState from "./EmptyState";
import CreatorPanel, {
  StatCard,
} from "./CreatorPanel";
import { AssignmentRow } from "./CreatorPanel";
import BrandPanel from "./BrandPanel";
import {
  dashboardTabsFor,
  type DashboardRole,
  type DashboardTabId,
} from "@/lib/roles";
import type { DashboardData } from "@/types/dashboard";

export default function DashboardShell({
  user,
  role,
  children,
}: {
  user: { id: string; name: string; role: string };
  role: DashboardRole;
  children?: React.ReactNode;
}) {
  const { logout } = useAuth();
  const tabs = useMemo(() => dashboardTabsFor(role), [role]);
  const defaultSection = tabs[0]?.id ?? "brand";
  const [activeSection, setActiveSection] = useState<string>(defaultSection);
  const [sectionTransition, setSectionTransition] = useState(true);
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

  useEffect(() => {
    setSectionTransition(false);
    const timer = setTimeout(() => setSectionTransition(true), 300);
    return () => clearTimeout(timer);
  }, [activeSection]);

  const handleLogout = async () => {
    await logout();
    window.location.href = "/auth?tab=login";
  };

  const stats = data?.stats ?? {
    availableCampaigns: 0,
    openJobs: 0,
    activeAssignments: 0,
    totalEarnedInr: 0,
    rating: 0,
  };

  // When children are provided (settings/escrow pages), render them in main area.
  // Otherwise render the dashboard panels based on active section.
  const effectiveSection =
    activeSection === "dashboard" ? defaultSection : activeSection;

  const mainContent = children ?? (
    <div className="pt-8">
      {effectiveSection === "creator" ? (
        <CreatorPanel
          name={user.name}
          stats={stats}
          campaigns={data?.campaigns ?? []}
          assignments={data?.assignments ?? []}
          isLoading={isLoading}
        />
      ) : null}

      {effectiveSection === "brand" ? (
        <BrandPanel
          stats={stats}
          campaigns={data?.campaigns ?? []}
          isLoading={isLoading}
        />
      ) : null}

      {/* Fallback: stats + assignments overview for roles without a dedicated panel (e.g. freelancer) */}
      {effectiveSection !== "creator" && effectiveSection !== "brand" ? (
        <div className="ds-card p-6 ds-animate-in ds-lift">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="ds-eyebrow">Dashboard Overview</p>
              <h1 className="ds-headline">Welcome back, {user.name}</h1>
              <p className="ds-body">Here’s a snapshot of your account activity.</p>
            </div>
          </div>

          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Open Jobs" value={String(stats.openJobs)} accent="saffron" delay="0ms" />
            <StatCard
              label="Active Assignments"
              value={String(stats.activeAssignments)}
              accent="emerald"
              delay="100ms"
            />
            <StatCard
              label="Total Earned"
              value={`₹${stats.totalEarnedInr.toLocaleString("en-IN")}`}
              accent="teal"
              delay="200ms"
            />
            <StatCard label="Rating" value={`${stats.rating} ★`} accent="rose" delay="300ms" />
          </div>

          <div className="space-y-3">
            {data?.assignments.length ? (
              data.assignments.map((assignment) => (
                <AssignmentRow key={assignment.id} assignment={assignment} />
              ))
            ) : (
              <EmptyState
                title="No assignments yet."
                description="Accepted jobs will show up here."
              />
            )}
          </div>
        </div>
      ) : null}
    </div>
  );

  return (
    <div className="dashboard-root flex min-h-screen">
      <CursorGlow />
      <Sidebar
        activeSection={activeSection}
        onSectionChange={(id) => setActiveSection(id)}
        role={role}
        user={user}
      />

      {/* Transition column: vertical divider between sidebar and main content */}
      <div className="w-px bg-dashboard-border self-stretch" />

      <main className="flex-1 overflow-y-auto bg-dashboard-bg text-dashboard-text">
        <div className="mx-auto max-w-4xl px-6 py-8">
          <div
            key={activeSection}
            className={`transition-opacity duration-300 ease-in-out ${
              sectionTransition ? "opacity-100" : "opacity-0"
            }`}
          >
            {mainContent}
          </div>
        </div>
      </main>
    </div>
  );
}
