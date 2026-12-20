"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/services/apiClient";
import { dashboardRoleFor } from "@/lib/roles";
import DashboardShell from "@/components/dashboard/DashboardShell";
import type { Job } from "@/types/jobs";

const APPLIED_KEY = "iw_applied_jobs";

function compactInr(value: number): string {
  if (value >= 100000) {
    const lakhs = value / 100000;
    return `₹${Number.isInteger(lakhs) ? lakhs.toFixed(0) : lakhs.toFixed(1)}L`;
  }
  return `₹${Math.round(value / 1000)}K`;
}

export default function ApplicationsPage() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [appliedIds, setAppliedIds] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem(APPLIED_KEY);
      return raw ? new Set(JSON.parse(raw)) : new Set();
    } catch {
      return new Set();
    }
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api<Job[]>("/api/jobs")
      .then(({ data }) => {
        if (active) setJobs(data);
      })
      .catch(() => {
        if (active) setJobs([]);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const appliedJobs = jobs.filter((job) => appliedIds.has(job.id));

  return (
    <DashboardShell
      user={{
        id: user?.id ?? "",
        name: user?.name ?? "Demo User",
        role: user?.role ?? "freelancer",
      }}
      role={dashboardRoleFor(user?.role)}
    >
      <div className="text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-dashboard-surface-strong border border-dashboard-border text-saffron">
          <span className="text-3xl">📋</span>
        </div>
        <p className="ds-eyebrow">My Applications</p>
        <h1 className="ds-headline mb-4">Applications</h1>
        <p className="mx-auto max-w-2xl ds-body">
          Jobs you have applied to and their current status.
        </p>
      </div>

      <div className="mx-auto max-w-5xl space-y-6">
        <div className="ds-card p-6">
          <h2 className="mb-6 ds-section-head">Applied Jobs</h2>
          {isLoading ? (
            <div className="h-32 flex items-center justify-center text-dashboard-text-muted">
              Loading applications…
            </div>
          ) : appliedJobs.length === 0 ? (
            <div className="p-8 text-center text-dashboard-text-muted">
              You haven&apos;t applied to any jobs yet.
              <br />
              Open a job card in the Freelancer dashboard and tap Apply.
            </div>
          ) : (
            <div className="space-y-3">
              {appliedJobs.map((job) => (
                <div
                  key={job.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-lg border border-dashboard-border bg-dashboard-surface-strong"
                >
                  <div>
                    <h3 className="font-semibold text-dashboard-text">
                      {job.title}
                    </h3>
                    <p className="text-xs text-dashboard-text-dim">
                      {job.brandName}
                    </p>
                  </div>
                  <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-dashboard-text-dim sm:grid-cols-4">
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
                        Status
                      </dt>
                      <dd className="font-semibold text-dashboard-text">
                        {job.status}
                      </dd>
                    </div>
                    <div>
                      <dt className="uppercase tracking-wider text-dashboard-text-dim">
                        Application
                      </dt>
                      <dd className="flex items-center gap-1.5 font-semibold text-emerald">
                        <span aria-hidden="true">✓</span> Applied
                      </dd>
                    </div>
                  </dl>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
