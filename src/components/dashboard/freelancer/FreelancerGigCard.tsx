"use client";

import { Clock, MessageSquare, Send, ShieldCheck, Upload } from "lucide-react";
import {
  DEMO_PLATFORM_FEE_RATE,
  type DemoFreelancerGig,
} from "@/lib/demo-data";
import CheckmarkDraw from "@/components/ui/CheckmarkDraw";

const MILESTONES = [
  { key: "draft", pct: 60, label: "60% First draft" },
  { key: "revisions", pct: 20, label: "20% Revisions" },
  { key: "final", pct: 20, label: "20% Final sign-off" },
] as const;

type FreelancerGigCardProps = {
  gig: DemoFreelancerGig;
  onUpload: (gig: DemoFreelancerGig) => void;
  onSubmitReview: (gig: DemoFreelancerGig) => void;
  onMessage: (gig: DemoFreelancerGig) => void;
};

export default function FreelancerGigCard({
  gig,
  onUpload,
  onSubmitReview,
  onMessage,
}: FreelancerGigCardProps) {
  const isVideoEdit = gig.category === "Video Editing";
  const allReleased = gig.releasedMilestones >= 3;
  const releasedPct =
    gig.releasedMilestones === 0
      ? 0
      : gig.releasedMilestones === 1
        ? 60
        : gig.releasedMilestones === 2
          ? 80
          : 100;
  const platformFee = Math.round(gig.budgetInr * DEMO_PLATFORM_FEE_RATE);
  const netPayout = gig.budgetInr - platformFee;

  return (
    <article
      className={`flex flex-col rounded-[24px] border-2 bg-[var(--iw-surface)] p-6 transition-all duration-200 hover:-translate-y-0.5 ${
        isVideoEdit
          ? "border-[#082567] shadow-[4px_4px_0px_#8B5CF6] dark:border-[#8B5CF6] dark:shadow-[4px_4px_0px_#082567]"
          : "border-[var(--iw-border)] shadow-[4px_4px_0px_var(--iw-shadow-neutral)] hover:border-[#082567]"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border-2 border-[var(--iw-border)] bg-[var(--iw-surface-alt)] px-3 py-0.5 font-mono text-xs font-bold uppercase tracking-[0.06em] text-[var(--iw-text)]">
            {gig.category}
          </span>
          <span className="rounded-full border border-[var(--iw-border)] bg-[var(--iw-surface-alt)] px-2.5 py-0.5 font-mono text-xs font-semibold uppercase tracking-[0.06em] text-[var(--iw-muted)]">
            Demo
          </span>
        </div>

        {/* Live 48h SLA countdown pill ONLY on video-editing tasks */}
        {isVideoEdit && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex -rotate-2 items-center gap-1 rounded-full border-2 border-[#0E1117] bg-[#8B5CF6] px-3 py-0.5 font-mono text-xs font-bold uppercase tracking-[0.06em] text-white shadow-[2px_2px_0px_#082567]">
              <Clock className="h-3 w-3" strokeWidth={2.6} aria-hidden="true" />
              48H SLA
            </span>
            {gig.slaCountdown && (
              <span className="rounded-full border border-[var(--iw-border)] bg-[var(--iw-surface-alt)] px-2.5 py-0.5 font-mono text-xs font-semibold text-[var(--role-accent-text)]">
                {gig.slaCountdown}
              </span>
            )}
          </div>
        )}
      </div>

      <h3 className="mt-4 text-lg font-bold leading-snug tracking-[-0.02em] text-[var(--iw-text)]">
        {gig.title}
      </h3>
      <p className="mt-1.5 text-sm leading-relaxed text-[var(--iw-muted)]">
        {gig.deliverableNote}
      </p>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--iw-border)] bg-[var(--iw-surface-alt)] px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-[#8B5CF6] bg-[#082567] font-mono text-xs font-bold text-[#F4F7FA]">
            {gig.clientInitials}
          </span>
          <div>
            <p className="text-sm font-bold text-[var(--iw-text)]">
              {gig.clientName}
            </p>
            <p className="font-mono text-[11px] text-[var(--iw-muted)]">
              {gig.timelineLabel}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="font-mono text-base font-bold text-[var(--iw-text)]">
            ₹{netPayout.toLocaleString("en-IN")}{" "}
            <span className="text-[10px] font-normal text-[var(--role-accent-text)]">
              net
            </span>
          </p>
          <p className="font-mono text-[10px] text-[var(--iw-muted)]">
            ₹{gig.budgetInr.toLocaleString("en-IN")} gross (−₹
            {platformFee.toLocaleString("en-IN")} fee)
          </p>
        </div>
      </div>

      {/* 60 / 20 / 20 Escrow Bar */}
      <div className="mt-5">
        <div className="mb-2 flex items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-[0.08em] text-[var(--role-accent-text)]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            60 / 20 / 20 Escrow
          </span>
          <span className="font-mono text-xs font-semibold text-[var(--iw-muted)]">
            {releasedPct}% released
          </span>
        </div>

        <div className="flex h-3 w-full gap-1 overflow-hidden rounded-full border border-[var(--iw-border)] bg-[var(--iw-surface-alt)] p-0.5">
          {MILESTONES.map((m, idx) => {
            const done = idx < gig.releasedMilestones;
            return (
              <div
                key={m.key}
                style={{ width: `${m.pct}%` }}
                className={`h-full rounded-full transition-colors duration-300 ${
                  done
                    ? idx === 0
                      ? "bg-[#082567]"
                      : "bg-[#8B5CF6]"
                    : "bg-[var(--iw-border)]/50"
                }`}
              />
            );
          })}
        </div>

        <div className="mt-2.5 grid grid-cols-3 gap-2">
          {MILESTONES.map((m, idx) => {
            const done = idx < gig.releasedMilestones;
            return (
              <div
                key={m.key}
                className={`flex items-center gap-1 font-mono text-[10px] font-semibold ${
                  done ? "text-[var(--iw-text)]" : "text-[var(--iw-muted)]"
                }`}
              >
                {done ? (
                  <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#8B5CF6] text-white">
                    <CheckmarkDraw className="h-2.5 w-2.5" strokeWidth={3.2} />
                  </span>
                ) : (
                  <span className="inline-block h-3.5 w-3.5 shrink-0 rounded-full border border-[var(--iw-border)]" />
                )}
                <span className="truncate">{m.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Actions */}
      <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t-2 border-dashed border-[var(--iw-dashed)] pt-4">
        <button
          type="button"
          onClick={() => onUpload(gig)}
          className="inline-flex h-9 items-center gap-1.5 rounded-full border-2 border-[var(--iw-border)] bg-[var(--iw-surface-alt)] px-4 text-xs font-bold text-[var(--iw-text)] transition-colors hover:border-[#8B5CF6] hover:text-[var(--role-accent-text)]"
        >
          <Upload className="h-3.5 w-3.5" aria-hidden="true" />
          Upload Deliverable
        </button>

        <button
          type="button"
          disabled={allReleased}
          onClick={() => onSubmitReview(gig)}
          className="inline-flex h-9 items-center gap-1.5 rounded-full border-2 border-[#8B5CF6] bg-[#082567] px-4 text-xs font-bold text-[#F4F7FA] shadow-[2px_2px_0px_#8B5CF6] transition-all hover:bg-[#0D348C] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Send className="h-3.5 w-3.5" aria-hidden="true" />
          {allReleased ? "Delivered & Paid" : "Submit for Review"}
        </button>

        <button
          type="button"
          onClick={() => onMessage(gig)}
          className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-full border-2 border-[var(--iw-border)] bg-[var(--iw-surface-alt)] px-3.5 text-xs font-bold text-[var(--iw-muted)] transition-colors hover:border-[#082567] hover:text-[var(--iw-text)]"
        >
          <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
          Message Client
        </button>
      </div>
    </article>
  );
}
