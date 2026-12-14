'use client';

import Link from "next/link";
import { useState, useEffect } from "react";
import { api } from "@/services/apiClient";

type AssignmentRow = {
  id: string;
  status: string;
  creatorId?: string | null;
  budgetInr?: number | null;
};

export default function AssignmentsPage() {
  const [assignments, setAssignments] = useState<AssignmentRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api<AssignmentRow[]>("/assignments?limit=20")
      .then(({ data }) => {
        setAssignments(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-white dark:bg-[#0A0B0F] text-slate-900 dark:text-slate-100 transition-colors duration-300 flex flex-col">
      <nav className="sticky top-0 z-40 border-b border-slate-200 dark:border-[#242832] bg-slate-50/50 dark:bg-[#0A0B0F]/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="font-display font-bold text-xl text-sapphire-600 dark:text-sapphire-400 tracking-tighter">
              InfluzWorld
            </Link>
            <div className="hidden md:flex items-center gap-4 text-sm text-slate-600 dark:text-slate-400">
              <Link href="/" className="hover:text-sapphire-600 dark:hover:text-sapphire-400">Home</Link>
              <Link href="/campaigns" className="hover:text-sapphire-600 dark:hover:text-sapphire-400">Campaigns</Link>
              <Link href="/assignments" className="text-sapphire-600 dark:text-sapphire-400 font-medium">Assignments</Link>
            </div>
          </div>
        </div>
      </nav>
      <main className="flex-1 max-w-7xl mx-auto px-4 py-12">
        <div className="mb-8">
          <h1 className="font-display text-[clamp(2rem,5vw,3rem)] font-bold text-slate-900 dark:text-slate-100 tracking-tighter mb-2">
            Assignments
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400">
            Track your active and completed assignments.
          </p>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <div className="w-10 h-10 rounded-full bg-sapphire-600 flex items-center justify-center text-[10px] font-bold text-white animate-spin mx-auto">IW</div>
          </div>
        ) : (
          <div className="space-y-4">
            {assignments.map((assignment) => (
              <div key={assignment.id} className="rounded-2xl border border-slate-200 dark:border-[#242832] bg-white dark:bg-[#11131A] p-6">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold text-slate-900 dark:text-slate-100">Assignment #{assignment.id.slice(-4)}</h3>
                  <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-sapphire/10 text-sapphire-600">
                    {assignment.status}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600 dark:text-slate-400">{assignment.creatorId ?? "Creator"}</span>
                  <span className="font-mono text-slate-400">
                    ₹{assignment.budgetInr?.toLocaleString("en-IN") ?? "—"}
                  </span>
                </div>
              </div>
            ))}
            {assignments.length === 0 && (
              <div className="py-20 text-center text-slate-400">
                No assignments yet.
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}