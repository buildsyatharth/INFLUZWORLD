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
          <h1 className="font-display text-[clamp(1.75rem,5vw,2.5rem)] font-bold tracking-tighter text-slate-900 dark:text-slate-100">
            Creator Dashboard
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Welcome back, {name}
          </p>
        </div>
        <Link
          href="/profile"
          className="rounded-xl bg-cyan-500 px-6 py-3 font-medium text-alabaster transition-colors hover:bg-cyan-400"
        >
          My Profile
        </Link>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Available Campaigns" value={String(stats.availableCampaigns)} />
        <StatCard label="Active Assignments" value={String(stats.activeAssignments)} />
        <StatCard label="Total Earned" value={`₹${stats.totalEarnedInr.toLocaleString("en-IN")}`} />
        <StatCard label="Rating" value={`${stats.rating} ★`} />
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 dark:border-[#242832] bg-slate-50 dark:bg-[#11131A] p-6">
          <h2 className="mb-6 flex items-center gap-2 font-display font-bold text-slate-900 dark:text-slate-100">
            <span className="flex h-6 w-6 items-center justify-center rounded bg-cyan/10 text-xs text-cyan-600">
              🎯
            </span>
            Available Campaigns
          </h2>
          <div className="space-y-3">
            {campaigns.map((campaign) => (
              <div
                key={campaign.id}
                className="rounded-xl border border-slate-200/50 p-3 transition-colors hover:border-cyan/50 dark:border-[#242832]/50"
              >
                <Link href={`/campaigns/${campaign.id}`} className="block">
                  <div className="mb-2 flex items-start justify-between gap-3">
                    <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                      {campaign.title}
                    </h3>
                    <span className="rounded bg-cyan/10 px-2 py-0.5 text-[10px] font-medium text-cyan-600">
                      {campaign.status}
                    </span>
                  </div>
                  <p className="mb-3 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">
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

        <section className="rounded-2xl border border-slate-200 dark:border-[#242832] bg-slate-50 dark:bg-[#11131A] p-6">
          <h2 className="mb-6 flex items-center gap-2 font-display font-bold text-slate-900 dark:text-slate-100">
            <span className="flex h-6 w-6 items-center justify-center rounded bg-amber/10 text-xs text-amber-600">
              📋
            </span>
            My Assignments
          </h2>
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

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-[#242832] dark:bg-[#11131A]">
      <p className="mb-1 text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
        {label}
      </p>
      <p className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
        {value}
      </p>
    </div>
  );
}

export function AssignmentRow({
  assignment,
}: {
  assignment: AssignmentSummary;
}) {
  return (
    <div className="rounded-xl border border-slate-200/50 p-3 dark:border-[#242832]/50">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="font-semibold text-slate-900 dark:text-slate-100">
          {assignment.title}
        </h3>
        <span className="rounded bg-amber/10 px-2 py-0.5 text-[10px] font-medium uppercase text-amber-600">
          {assignment.status}
        </span>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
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
