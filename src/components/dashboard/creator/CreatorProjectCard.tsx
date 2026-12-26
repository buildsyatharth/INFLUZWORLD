"use client";

import { Clock, MessageSquare, PlayCircle, ShieldCheck } from "lucide-react";
import {
  DEMO_PLATFORM_FEE_RATE,
  type DemoCreatorBrief,
} from "@/lib/demo-data";
import CheckmarkDraw from "@/components/ui/CheckmarkDraw";

type CreatorProjectCardProps = {
  brief: DemoCreatorBrief;
  onReviewDraft: (brief: DemoCreatorBrief) => void;
  onReleaseMilestone: (brief: DemoCreatorBrief) => void;
  onMessage: (brief: DemoCreatorBrief) => void;
};

export default function CreatorProjectCard({
  brief,
  onReviewDraft,
  onReleaseMilestone,
  onMessage,
}: CreatorProjectCardProps) {
  const isVideoEdit = brief.category === "Video Editing";
  const allReleased = brief.releasedMilestones >= 3;
  const releasedPct =
    brief.releasedMilestones === 0
      ? 0
      : brief.releasedMilestones === 1
        ? 60
        : brief.releasedMilestones === 2
          ? 80
          : 100;

  const firstDraftInr = Math.round(brief.budgetInr * 0.6);
  const revisionsInr = Math.round(brief.budgetInr * 0.2);
  const finalInr = Math.max(0, brief.budgetInr - firstDraftInr - revisionsInr);
  const serviceFee = Math.round(brief.budgetInr * DEMO_PLATFORM_FEE_RATE);
  const escrowTotal = brief.budgetInr + serviceFee;

  const milestones = [
    { key: "draft", pct: 60, label: "60% Draft", amount: firstDraftInr },
    { key: "revisions", pct: 20, label: "20% Rev", amount: revisionsInr },
    { key: "final", pct: 20, label: "20% Final", amount: finalInr },
  ] as const;

  const notes = brief.draftNotes ?? [];

  return (
    <article
      className={`flex flex-col rounded-[24px] border-2 bg-[var(--iw-surface)] p-6 transition-all duration-200 hover:-translate-y-0.5 ${
        isVideoEdit
          ? "border-[#082567] shadow-[4px_4px_0px_#FF5C35] dark:border-[#FF5C35] dark:shadow-[4px_4px_0px_#082567]"
          : "border-[var(--iw-border)] shadow-[4px_4px_0px_var(--iw-shadow-neutral)] hover:border-[#082567]"
      }`}
    >
      {/* Top badges row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border-2 border-[var(--iw-border)] bg-[var(--iw-surface-alt)] px-3 py-0.5 font-mono text-xs font-bold uppercase tracking-[0.06em] text-[var(--iw-text)]">
            {brief.category}
          </span>
          <span className="rounded-full border border-[var(--iw-border)] bg-[var(--iw-surface-alt)] px-2.5 py-0.5 font-mono text-xs font-semibold uppercase tracking-[0.06em] text-[var(--iw-muted)]">
            Demo
          </span>
        </div>

        {/* Strictly Video Editing 48H SLA badge + countdown */}
        {isVideoEdit && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex -rotate-2 items-center gap-1 rounded-full border-2 border-[#0E1117] bg-[#FF5C35] px-3 py-0.5 font-mono text-xs font-bold uppercase tracking-[0.06em] text-[#0E1117] shadow-[2px_2px_0px_#082567]">
              <Clock className="h-3 w-3" strokeWidth={2.6} aria-hidden="true" />
              48H SLA
            </span>
            {brief.slaCountdown && (
              <span className="rounded-full border border-[var(--iw-border)] bg-[var(--iw-surface-alt)] px-2.5 py-0.5 font-mono text-xs font-semibold text-[var(--role-accent-text)]">
                {brief.slaCountdown}
              </span>
            )}
          </div>
        )}
      </div>

      <h3 className="mt-4 text-lg font-bold leading-snug tracking-[-0.02em] text-[var(--iw-text)]">
        {brief.title}
      </h3>
      <p className="mt-1.5 text-sm leading-relaxed text-[var(--iw-muted)]">
        {brief.description}
      </p>

      {/* Assigned freelancer + Escrow total */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--iw-border)] bg-[var(--iw-surface-alt)] px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-[#FF5C35] bg-[#082567] font-mono text-xs font-bold text-[#F4F7FA]">
            {brief.freelancerInitials}
          </span>
          <div>
            <p className="text-sm font-bold text-[var(--iw-text)]">
              {brief.freelancerName}
            </p>
            <p className="font-mono text-[11px] text-[var(--iw-muted)]">
              {brief.timelineLabel}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="font-mono text-base font-bold text-[var(--iw-text)]">
            ₹{escrowTotal.toLocaleString("en-IN")}
          </p>
          <p className="font-mono text-xs font-semibold text-[var(--iw-muted)]">
            ₹{brief.budgetInr.toLocaleString("en-IN")} + ₹{serviceFee.toLocaleString("en-IN")} fee
          </p>
        </div>
      </div>

      {/* Interactive 60 / 20 / 20 Milestone Escrow Calculator Breakdown */}
      <div className="mt-5">
        <div className="mb-2 flex items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--role-accent-text)]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            60 / 20 / 20 Escrow
          </span>
          <span className="font-mono text-[11px] font-semibold text-[var(--iw-muted)]">
            {releasedPct}% released
          </span>
        </div>

        <div className="flex h-3 w-full gap-1 overflow-hidden rounded-full border border-[var(--iw-border)] bg-[var(--iw-surface-alt)] p-0.5">
          {milestones.map((m, idx) => {
            const done = idx < brief.releasedMilestones;
            return (
              <div
                key={m.key}
                style={{ width: `${m.pct}%` }}
                className={`h-full rounded-full transition-colors duration-300 ${
                  done
                    ? idx === 0
                      ? "bg-[#082567]"
                      : "bg-[#FF5C35]"
                    : "bg-[var(--iw-border)]/40"
                }`}
              />
            );
          })}
        </div>

        <div className="mt-2.5 grid grid-cols-3 gap-2">
          {milestones.map((m, idx) => {
            const done = idx < brief.releasedMilestones;
            return (
              <div
                key={m.key}
                className={`rounded-lg border px-2 py-1.5 font-mono text-xs ${
                  done
                    ? "border-[#082567] bg-[var(--iw-surface-alt)] font-bold text-[var(--iw-text)]"
                    : "border-[var(--iw-border)]/70 bg-transparent text-[var(--iw-muted)]"
                }`}
              >
                <div className="flex items-center gap-1">
                  {done ? (
                    <span className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full bg-[#FF5C35] text-[#0E1117]">
                      <CheckmarkDraw className="h-2.5 w-2.5" strokeWidth={3.2} />
                    </span>
                  ) : (
                    <span className="inline-block h-3 w-3 shrink-0 rounded-full border border-[var(--iw-border)]" />
                  )}
                  <span className="truncate">{m.label}</span>
                </div>
                <p className="mt-0.5 pl-4 font-bold text-[var(--iw-text)]">
                  ₹{m.amount.toLocaleString("en-IN")}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Timestamped Draft Notes preview */}
      {notes.length > 0 && (
        <div className="mt-4 rounded-xl border border-[var(--iw-border)] bg-[var(--iw-surface-alt)] p-3">
          <p className="mb-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--iw-muted)]">
            Timestamped Draft Notes ({notes.length})
          </p>
          <ul className="space-y-1.5">
            {notes.slice(-2).map((n) => (
              <li key={n.id} className="flex items-start gap-2 text-xs">
                <span className="shrink-0 rounded bg-[#082567] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#FF5C35]">
                  {n.timestamp}
                </span>
                <span className="text-[var(--iw-text)]">{n.note}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Actions */}
      <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t-2 border-dashed border-[var(--iw-dashed)] pt-4">
        <button
          type="button"
          onClick={() => onReviewDraft(brief)}
          className="inline-flex h-9 items-center gap-1.5 rounded-full border-2 border-[var(--iw-border)] bg-[var(--iw-surface-alt)] px-4 text-xs font-bold text-[var(--iw-text)] transition-colors hover:border-[#082567] hover:text-[var(--role-accent-text)]"
        >
          <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
          Review Draft
        </button>

        <button
          type="button"
          disabled={allReleased}
          onClick={() => onReleaseMilestone(brief)}
          className="inline-flex h-9 items-center gap-1.5 rounded-full border-2 border-[#0E1117] bg-[#FF5C35] px-4 text-xs font-bold text-[#0E1117] shadow-[2px_2px_0px_#082567] transition-all hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {allReleased ? "All Milestones Released" : "Approve & Release Milestone"}
        </button>

        <button
          type="button"
          onClick={() => onMessage(brief)}
          className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-full border-2 border-[var(--iw-border)] bg-[var(--iw-surface-alt)] px-3.5 text-xs font-bold text-[var(--iw-muted)] transition-colors hover:border-[#082567] hover:text-[var(--iw-text)]"
        >
          <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
          Message
        </button>
      </div>
    </article>
  );
}
