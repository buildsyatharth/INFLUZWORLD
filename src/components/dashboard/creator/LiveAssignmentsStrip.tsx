"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Check, Clock, Layers } from "lucide-react";
import {
  ASSIGNMENT_STAGES,
  type LiveAssignment,
} from "@/lib/creator-dashboard-data";

type LiveAssignmentsStripProps = {
  assignments: readonly LiveAssignment[];
  onViewAssignment: (assignment: LiveAssignment) => void;
};

/**
 * Full-width top Bento hero strip showing the currently active brand assignment,
 * specialist team member, stage progression, completed steps, and next action.
 */
export default function LiveAssignmentsStrip({
  assignments,
  onViewAssignment,
}: LiveAssignmentsStripProps) {
  const [selectedId, setSelectedId] = useState(assignments[0]?.id ?? "");
  const active =
    assignments.find((item) => item.id === selectedId) ?? assignments[0];

  if (!active) return null;

  return (
    <section
      aria-label="Live Assignments and Progress"
      className="dash-card dash-card-interactive col-span-12 p-5 sm:p-6"
    >
      {/* Top Row: Heading + Assignment Switcher Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#082567]/15 pb-4 dark:border-[#082567]/35">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--dash-accent-soft)] text-[#DB2777]">
            <Layers className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-bold tracking-tight text-[#082567] dark:text-white">
              Live Assignments &amp; Progress
            </h2>
            <p className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
              Demo data · Track brand-run deliverables in real time.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Switch active assignment">
          {assignments.map((item) => {
            const isSelected = item.id === active.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedId(item.id)}
                className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                  isSelected
                    ? "bg-[var(--dash-accent-soft)] text-[#DB2777] ring-2 ring-[#DB2777]"
                    : "bg-[var(--iw-surface-alt)] text-[#334155] hover:text-[#082567] dark:text-[#CBD5E1] dark:hover:text-white"
                }`}
              >
                {item.brand}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content Grid */}
      <motion.div
        key={active.id}
        initial={{ opacity: 0.75, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start"
      >
        {/* Left: Current Assignment + Specialist + Due Timer */}
        <div className="space-y-4 lg:col-span-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B] dark:text-[#94A3B8]">
              Currently Working On
            </p>
            <h3 className="mt-1 text-xl font-extrabold tracking-tight text-[#082567] dark:text-white">
              {active.title} — {active.brand}
            </h3>
            <p className="mt-1 text-xs font-semibold text-[#DB2777]">
              {active.deliverableType}
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-[#082567]/15 bg-[var(--iw-surface-alt)] p-3 dark:border-[#082567]/35">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#082567] text-xs font-extrabold text-white">
              {active.specialistInitials}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-[#082567] dark:text-white">
                {active.specialistName}
              </p>
              <p className="truncate text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
                {active.specialistRole}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--dash-accent-soft)] px-3 py-1 text-xs font-bold text-[#DB2777] tabular-nums">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {active.dueLabel}
            </span>
            <button
              type="button"
              onClick={() => onViewAssignment(active)}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#DB2777] px-4 text-xs font-bold text-white transition-colors hover:bg-[#BE185D]"
            >
              View Assignment
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Center/Right: Progress Bar + Stage Pills + Done vs Next */}
        <div className="space-y-4 lg:col-span-8">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B] dark:text-[#94A3B8]">
                Overall Progress · {ASSIGNMENT_STAGES[active.stageIndex]}
              </span>
              <span className="text-lg font-black text-[#082567] tabular-nums dark:text-white">
                {active.progressPct}%
              </span>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[var(--iw-surface-alt)] ring-1 ring-[#082567]/15 dark:ring-[#082567]/35">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${active.progressPct}%` }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="h-full rounded-full bg-[#DB2777]"
              />
            </div>

            {/* 4-Stage Pill Track */}
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {ASSIGNMENT_STAGES.map((stage, idx) => {
                const done = idx < active.stageIndex;
                const current = idx === active.stageIndex;
                return (
                  <div
                    key={stage}
                    className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-[11px] font-bold ${
                      current
                        ? "border-[#DB2777] bg-[var(--dash-accent-soft)] text-[#DB2777]"
                        : done
                          ? "border-[#082567]/20 bg-[var(--iw-surface-alt)] text-[#082567] dark:border-[#082567]/40 dark:text-white"
                          : "border-[var(--iw-border)] text-[#64748B] dark:text-[#94A3B8]"
                    }`}
                  >
                    <span
                      className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] ${
                        done || current
                          ? "bg-[#DB2777] text-white"
                          : "bg-[var(--iw-surface-alt)] text-[#64748B]"
                      }`}
                    >
                      {done ? <Check className="h-2.5 w-2.5" strokeWidth={3} aria-hidden="true" /> : idx + 1}
                    </span>
                    <span className="truncate">{stage}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {/* Completed Steps */}
            <div className="rounded-xl border border-[#082567]/15 bg-[var(--iw-surface-alt)] p-3.5 dark:border-[#082567]/35">
              <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B] dark:text-[#94A3B8]">
                Done
              </p>
              <ul className="mt-2 space-y-1.5">
                {active.completedSteps.map((step) => (
                  <li
                    key={step}
                    className="flex items-start gap-2 text-xs font-medium text-[#334155] dark:text-[#CBD5E1]"
                  >
                    <Check
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#DB2777]"
                      strokeWidth={2.8}
                      aria-hidden="true"
                    />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Next Step */}
            <div className="rounded-xl border border-[#082567]/15 bg-[var(--iw-surface-alt)] p-3.5 dark:border-[#082567]/35">
              <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#DB2777]">
                Up Next
              </p>
              <p className="mt-2 text-sm font-bold leading-snug text-[#082567] dark:text-white">
                {active.nextStep}
              </p>
              {active.isVideoEdit && (
                <p className="mt-2 text-[11px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
                  48h turnaround SLA applies to this video edit.
                </p>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
