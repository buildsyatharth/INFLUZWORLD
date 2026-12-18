"use client";

import EmptyState from "./EmptyState";
import { AssignmentRow } from "./CreatorPanel";
import type { AssignmentSummary, DashboardStats } from "@/types/dashboard";
import type { Job } from "@/types/jobs";

function compactInr(value: number): string {
  if (value >= 100000) {
    const lakhs = value / 100000;
    return `₹${Number.isInteger(lakhs) ? lakhs.toFixed(0) : lakhs.toFixed(1)}L`;
  }
  return `₹${Math.round(value / 1000)}K`;
}

export default function FreelancerPanel({
  name,
  stats,
  jobs,
  assignments,
  isLoading,
}: {
  name: string;
  stats: DashboardStats;
  jobs: Job[];
  assignments: AssignmentSummary[];
  isLoading?: boolean;
}) {
  return (
    <div
      id="dashboard-panel-freelancer"
      role="tabpanel"
      aria-labelledby="dashboard-tab-freelancer"
    >
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-[clamp(1.75rem,5vw,2.5rem)] font-bold tracking-tighter text-slate-900 dark:text-slate-100">
            Freelancer Dashboard
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Welcome back, {name}
          </p>
        </div>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-[#242832] dark:bg-[#11131A]">
          <p className="mb-1 text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Open Jobs
          </p>
          <p className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
            {stats.openJobs}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-[#242832] dark:bg-[#11131A]">
          <p className="mb-1 text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Active Assignments
          </p>
          <p className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
            {stats.activeAssignments}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-[#242832] dark:bg-[#11131A]">
          <p className="mb-1 text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Total Earned
          </p>
          <p className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
            ₹{stats.totalEarnedInr.toLocaleString("en-IN")}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-[#242832] dark:bg-[#11131A]">
          <p className="mb-1 text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Rating
          </p>
          <p className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
            {stats.rating} ★
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-slate-50 p-6 dark:border-[#242832] dark:bg-[#11131A]">
          <h2 className="mb-6 flex items-center gap-2 font-display font-bold text-slate-900 dark:text-slate-100">
            <span className="flex h-6 w-6 items-center justify-center rounded bg-amber/10 text-xs text-amber-600">
              💼
            </span>
            Available Jobs
          </h2>
          <div className="space-y-3">
            {jobs.map((job) => (
              <article
                key={job.id}
                className="rounded-xl border border-slate-200/50 p-4 transition-colors hover:border-amber/50 dark:border-[#242832]/50"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                      {job.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {job.brandName}
                    </p>
                  </div>
                  <span className="rounded bg-amber/10 px-2 py-0.5 text-[10px] font-medium uppercase text-amber-600">
                    {job.status}
                  </span>
                </div>

                <p className="mt-2 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">
                  {job.objective}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {job.deliverables.map((deliverable) => (
                    <span
                      key={`${job.id}-${deliverable.type}`}
                      className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] text-slate-600 dark:border-[#242832] dark:bg-[#14161C] dark:text-slate-300"
                    >
                      {deliverable.type} × {deliverable.count}
                    </span>
                  ))}
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {job.requiredSkills.map((skill) => (
                    <span
                      key={`${job.id}-${skill}`}
                      className="rounded-full bg-slate-200 px-2.5 py-1 text-[11px] text-slate-600 dark:bg-[#14161C] dark:text-slate-300"
                    >
                      {skill}
                    </span>
                  ))}
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-slate-600 dark:text-slate-400 sm:grid-cols-4">
                  <div>
                    <dt className="uppercase tracking-wider text-slate-400">Budget</dt>
                    <dd className="font-semibold text-slate-900 dark:text-slate-100">
                      {compactInr(job.budgetInr)}
                    </dd>
                  </div>
                  <div>
                    <dt className="uppercase tracking-wider text-slate-400">Turnaround</dt>
                    <dd className="font-semibold text-slate-900 dark:text-slate-100">
                      {job.turnaroundHours}h
                    </dd>
                  </div>
                  <div>
                    <dt className="uppercase tracking-wider text-slate-400">Deadline</dt>
                    <dd className="font-semibold text-slate-900 dark:text-slate-100">
                      {new Date(job.deadline).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                      })}
                    </dd>
                  </div>
                  <div>
                    <dt className="uppercase tracking-wider text-slate-400">Applicants</dt>
                    <dd className="font-semibold text-slate-900 dark:text-slate-100">
                      {job.applicantsCount}
                    </dd>
                  </div>
                </dl>

                <div className="mt-4 flex items-center justify-between gap-3">
                  <span className="text-[11px] text-slate-400">Applications open soon</span>
                  <button
                    type="button"
                    disabled
                    title="Applications open soon"
                    className="cursor-not-allowed rounded-xl border border-slate-200 px-5 py-2 text-sm font-medium text-slate-400 dark:border-[#242832] dark:text-slate-500"
                  >
                    Apply
                  </button>
                </div>
              </article>
            ))}
            {!isLoading && jobs.length === 0 ? (
              <EmptyState
                title="No open jobs right now."
                description="Fresh freelance briefs land here every week."
              />
            ) : null}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-slate-50 p-6 dark:border-[#242832] dark:bg-[#11131A]">
          <h2 className="mb-6 flex items-center gap-2 font-display font-bold text-slate-900 dark:text-slate-100">
            <span className="flex h-6 w-6 items-center justify-center rounded bg-cyan/10 text-xs text-cyan-600">
              🤝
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
                description="Accepted freelance jobs will show up here."
              />
            ) : null}
          </div>
        </section>
      </div>
    </div>
  );
}
