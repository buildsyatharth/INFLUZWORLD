"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import EmptyState from "./EmptyState";
import { AssignmentRow } from "./CreatorPanel";
import type { AssignmentSummary, DashboardStats } from "@/types/dashboard";
import type { Job } from "@/types/jobs";

const APPLIED_KEY = "iw_applied_jobs";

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
  const router = useRouter();

  const [applied, setApplied] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem(APPLIED_KEY);
      return raw ? new Set(JSON.parse(raw)) : new Set();
    } catch {
      return new Set();
    }
  });

  const handleApply = useCallback(
    (job: Job) => {
      if (applied.has(job.id)) return;
      const next = new Set(applied);
      next.add(job.id);
      setApplied(next);
      try {
        localStorage.setItem(APPLIED_KEY, JSON.stringify([...next]));
      } catch {
        // localStorage may be unavailable in some environments; ignore.
      }
      router.push("/dashboard/applications");
    },
    [applied, router],
  );

  const isApplied = (id: string) => applied.has(id);

  return (
    <div
      id="dashboard-panel-freelancer"
      role="tabpanel"
      aria-labelledby="dashboard-tab-freelancer"
    >
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="ds-eyebrow">Welcome back</p>
          <h1 className="ds-headline">Freelancer Dashboard</h1>
          <p className="ds-body">Welcome back, {name}</p>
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

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <section className="ds-animate-in ds-lift ds-panel p-6" style={{ animationDelay: "400ms" }}>
          <div className="mb-6 flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded bg-dashboard-surface-strong text-saffron">
              💼
            </span>
            <h2 className="ds-section-head">Available Jobs</h2>
          </div>
          <div className="space-y-3">
            {jobs.map((job) => (
              <article key={job.id} className="ds-card ds-lift p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-dashboard-text">
                      {job.title}
                    </h3>
                    <p className="text-xs text-dashboard-text-dim">
                      {job.brandName}
                    </p>
                  </div>
                  <span className="rounded bg-amber/10 px-2 py-0.5 text-[10px] font-medium uppercase text-amber-600">
                    {job.status}
                  </span>
                </div>

                <p className="mt-2 line-clamp-2 text-sm text-dashboard-text-muted">
                  {job.objective}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {job.deliverables.map((deliverable) => (
                    <span
                      key={`${job.id}-${deliverable.type}`}
                      className="rounded-full border border-dashboard-border bg-dashboard-surface-strong px-2.5 py-1 text-[11px] text-dashboard-text-dim"
                    >
                      {deliverable.type} × {deliverable.count}
                    </span>
                  ))}
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {job.requiredSkills.map((skill) => (
                    <span
                      key={`${job.id}-${skill}`}
                      className="rounded-full border border-dashboard-border bg-dashboard-surface-strong px-2.5 py-1 text-[11px] text-dashboard-text-dim"
                    >
                      {skill}
                    </span>
                  ))}
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-dashboard-text-dim sm:grid-cols-4">
                  <div>
                    <dt className="uppercase tracking-wider text-dashboard-text-dim">
                      Budget
                    </dt>
                    <dd className="font-semibold text-dashboard-text">
                      {compactInr(job.budgetInr)}
                    </dd>
                  </div>
                  <div>
                    <dt className="uppercase tracking-wider text-dashboard-text-dim">
                      Turnaround
                    </dt>
                    <dd className="font-semibold text-dashboard-text">
                      {job.turnaroundHours}h
                    </dd>
                  </div>
                  <div>
                    <dt className="uppercase tracking-wider text-dashboard-text-dim">
                      Deadline
                    </dt>
                    <dd className="font-semibold text-dashboard-text">
                      {new Date(job.deadline).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                      })}
                    </dd>
                  </div>
                  <div>
                    <dt className="uppercase tracking-wider text-dashboard-text-dim">
                      Applicants
                    </dt>
                    <dd className="font-semibold text-dashboard-text">
                      {job.applicantsCount}
                    </dd>
                  </div>
                </dl>

                <div className="mt-4 flex items-center justify-between gap-3">
                  <span className="text-[11px] text-dashboard-text-dim">
                    {isApplied(job.id) ? "Applied" : "Apply now"}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleApply(job)}
                    disabled={isApplied(job.id)}
                    title={isApplied(job.id) ? "Already applied" : "Apply to this job"}
                    className={`rounded-lg border px-5 py-2 text-sm font-medium transition-all duration-200 ${
                      isApplied(job.id)
                        ? "bg-dashboard-surface-strong text-dashboard-text-muted border-transparent cursor-default"
                        : "border-dashboard-accent text-dashboard-accent hover:bg-dashboard-accent/10 hover:text-dashboard-accent"
                    }`}
                  >
                    {isApplied(job.id) ? "Applied" : "Apply"}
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

        <section className="ds-animate-in ds-lift ds-panel p-6" style={{ animationDelay: "500ms" }}>
          <div className="mb-6 flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded bg-dashboard-surface-strong text-teal">
              🤝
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
                description="Accepted freelance jobs will show up here."
              />
            ) : null}
          </div>
        </section>
      </div>
    </div>
  );
}

function StatCard({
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
