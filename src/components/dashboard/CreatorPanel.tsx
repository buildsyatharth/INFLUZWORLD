"use client";

import Link from "next/link";
import EmptyState from "./EmptyState";
import type {
  AssignmentSummary,
  CampaignSummary,
  DashboardStats,
} from "@/types/dashboard";

export default function CreatorPanel({
  name,
  stats,
  campaigns,
  assignments,
  isLoading,
}: {
  name: string;
  stats: DashboardStats;
  campaigns: CampaignSummary[];
  assignments: AssignmentSummary[];
  isLoading?: boolean;
}) {
  return (
    <div id="dashboard-panel-creator" role="tabpanel" aria-labelledby="dashboard-tab-creator">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="ds-eyebrow">Welcome back</p>
          <h1 className="ds-headline">Creator Dashboard</h1>
          <p className="ds-body">Welcome back, {name}</p>
        </div>
        <Link
          href="/profile"
          className="ds-btn-primary"
        >
          My Profile
        </Link>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Available Campaigns"
          value={String(stats.availableCampaigns)}
          accent="teal"
          delay="0ms"
        />
        <StatCard
          label="Active Assignments"
          value={String(stats.activeAssignments)}
          accent="saffron"
          delay="100ms"
        />
        <StatCard
          label="Total Earned"
          value={`₹${stats.totalEarnedInr.toLocaleString("en-IN")}`}
          accent="emerald"
          delay="200ms"
        />
        <StatCard label="Rating" value={`${stats.rating} ★`} accent="rose" delay="300ms" />
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <section className="ds-animate-in ds-lift ds-panel p-6" style={{ animationDelay: "400ms" }}>
          <div className="mb-6 flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded bg-dashboard-surface-strong text-teal">
              🎯
            </span>
            <h2 className="ds-section-head">Available Campaigns</h2>
          </div>
          <div className="space-y-3">
            {campaigns.map((campaign) => (
              <div
                key={campaign.id}
                className="ds-card ds-lift p-4"
              >
                <Link href={`/campaigns/${campaign.id}`} className="block">
                  <div className="mb-2 flex items-start justify-between gap-3">
                    <h3 className="font-semibold text-dashboard-text">
                      {campaign.title}
                    </h3>
                    <span className="rounded bg-teal/10 px-2 py-0.5 text-[10px] font-medium text-teal">
                      {campaign.status}
                    </span>
                  </div>
                  <p className="mb-3 line-clamp-2 text-sm text-dashboard-text-muted">
                    {campaign.objective}
                  </p>
                </Link>
              </div>
            ))}
            {!isLoading && campaigns.length === 0 ? (
              <EmptyState
                title="No campaigns available."
                description="New brand campaigns will show up here."
              />
            ) : null}
          </div>
        </section>

        <section className="ds-animate-in ds-lift ds-panel p-6" style={{ animationDelay: "500ms" }}>
          <div className="mb-6 flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded bg-dashboard-surface-strong text-saffron">
              📋
            </span>
            <h2 className="ds-section-head">My Assignments</h2>
          </div>
          <div className="space-y-3">
            {assignments.map((assignment) => (
              <AssignmentRow key={assignment.id} assignment={assignment} />
            ))}
            {!isLoading && assignments.length === 0 ? (
              <EmptyState
                title="No assignments yet."
                description="Assignments you win will show up here."
              />
            ) : null}
          </div>
        </section>
      </div>
    </div>
  );
}

export function StatCard({
  label,
  value,
  accent,
  delay = "0ms",
}: {
  label: string;
  value: string;
  accent: "teal" | "saffron" | "emerald" | "rose";
  delay?: string;
}) {
  const accentColors: Record<string, { bg: string; text: string }> = {
    teal: { bg: "bg-teal/10", text: "text-teal" },
    saffron: { bg: "bg-saffron/10", text: "text-saffron" },
    emerald: { bg: "bg-emerald/10", text: "text-emerald" },
    rose: { bg: "bg-rose/10", text: "text-rose" },
  };
  const { bg, text } = accentColors[accent];

  return (
    <div className="ds-animate-in ds-lift ds-stat-card p-5" style={{ animationDelay: delay }}>
      <p className="mb-1 ds-stat-label">{label}</p>
      <p className={`ds-stat-value ${text}`}>
        {value}
        {accent === "rose" ? (
          <span className="ml-1 text-dashboard-text-muted">★</span>
        ) : null}
      </p>
      <div className={`mt-2 h-1 w-8 rounded-full ${bg}`} />
    </div>
  );
}

export function AssignmentRow({
  assignment,
}: {
  assignment: AssignmentSummary;
}) {
  return (
    <div className="ds-card p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="font-semibold text-dashboard-text">
          {assignment.title}
        </h3>
        <span className="rounded bg-amber/10 px-2 py-0.5 text-[10px] font-medium uppercase text-amber-600">
          {assignment.status}
        </span>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-dashboard-text-dim">
        <span>₹{assignment.budgetInr.toLocaleString("en-IN")}</span>
        <span>
          Assigned {new Date(assignment.assignedAt).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })}
        </span>
      </div>
    </div>
  );
}
