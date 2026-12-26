"use client";

import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileCheck2,
  MessageSquarePlus,
  Sparkles,
} from "lucide-react";
import type { StructuredReview } from "@/lib/creator-dashboard-data";

type ReviewCenterSectionProps = {
  reviews: readonly StructuredReview[];
  onApprove: (review: StructuredReview) => void;
  onRequestChanges: (review: StructuredReview, note: string) => void;
  onOpenPreview: (review: StructuredReview) => void;
};

/**
 * Structured Review Center with version/timestamp metadata, preview summary,
 * verification checklist, categorized feedback notes, and inline revision actions.
 */
export default function ReviewCenterSection({
  reviews,
  onApprove,
  onRequestChanges,
  onOpenPreview,
}: ReviewCenterSectionProps) {
  const [selectedId, setSelectedId] = useState(reviews[0]?.id ?? "");
  const [requestBoxOpen, setRequestBoxOpen] = useState(false);
  const [revisionNote, setRevisionNote] = useState("");
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});
  const [approvedIds, setApprovedIds] = useState<string[]>([]);

  const review = reviews.find((r) => r.id === selectedId) ?? reviews[0];
  if (!review) return null;

  const isApproved = approvedIds.includes(review.id);

  const handleToggleCheck = (id: string, fallback: boolean) => {
    setCheckedMap((prev) => ({ ...prev, [id]: !(prev[id] ?? fallback) }));
  };

  const handleApproveClick = () => {
    if (!approvedIds.includes(review.id)) {
      setApprovedIds((prev) => [...prev, review.id]);
    }
    onApprove(review);
  };

  const handleSubmitChanges = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revisionNote.trim()) return;
    onRequestChanges(review, revisionNote.trim());
    setRevisionNote("");
    setRequestBoxOpen(false);
  };

  return (
    <section
      id="creator-review-center"
      className="dash-card dash-card-interactive col-span-12 scroll-mt-24 p-5 sm:p-6"
    >
      {/* Header + Draft Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#082567]/15 pb-4 dark:border-[#082567]/35">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--dash-accent-soft)] text-[#DB2777]">
            <FileCheck2 className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-bold tracking-tight text-[#082567] dark:text-white">
              Review Center
            </h2>
            <p className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
              {review.version} · {review.submittedAt} · Submitted by {review.reviewerName}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Select draft to review">
          {reviews.map((item) => {
            const active = item.id === review.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setSelectedId(item.id);
                  setRequestBoxOpen(false);
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  active
                    ? "bg-[var(--dash-accent-soft)] text-[#DB2777] ring-2 ring-[#DB2777]"
                    : "bg-[var(--iw-surface-alt)] text-[#334155] hover:text-[#082567] dark:text-[#CBD5E1] dark:hover:text-white"
                }`}
              >
                {item.brand} · {item.version}
              </button>
            );
          })}
        </div>
      </div>

      {/* Deliverable Preview Summary + Checklist */}
      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B] dark:text-[#94A3B8]">
              Deliverable Preview Summary
            </p>
            <h3 className="mt-1 text-base font-extrabold text-[#082567] dark:text-white">
              {review.assignmentTitle}
            </h3>
            <dl className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {[
                { label: "Format", value: review.format },
                { label: "Duration / Ratio", value: review.durationAspect },
              ].map((spec) => (
                <div
                  key={spec.label}
                  className="rounded-xl border border-[#082567]/15 bg-[var(--iw-surface-alt)] p-3 dark:border-[#082567]/35"
                >
                  <dt className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#64748B] dark:text-[#94A3B8]">
                    {spec.label}
                  </dt>
                  <dd className="mt-0.5 text-xs font-bold text-[#082567] tabular-nums dark:text-white">
                    {spec.value}
                  </dd>
                </div>
              ))}
              <div className="rounded-xl border border-[#082567]/15 bg-[var(--iw-surface-alt)] p-3 dark:border-[#082567]/35 sm:col-span-2">
                <dt className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#64748B] dark:text-[#94A3B8]">
                  Caption &amp; Hook Status
                </dt>
                <dd className="mt-0.5 text-xs font-bold text-[#082567] dark:text-white">
                  {review.captionStatus}
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-xl border border-[#082567]/15 bg-[var(--iw-surface-alt)] p-4 dark:border-[#082567]/35">
            <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B] dark:text-[#94A3B8]">
              Quality Checklist
            </p>
            <ul className="mt-2.5 space-y-2">
              {review.checklist.map((item) => {
                const isChecked = checkedMap[item.id] ?? item.checked;
                return (
                  <li key={item.id}>
                    <label className="flex cursor-pointer items-center gap-2.5 text-xs font-semibold text-[#334155] dark:text-[#CBD5E1]">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleToggleCheck(item.id, item.checked)}
                        className="h-4 w-4 rounded border border-[#CBD5E1] accent-[#DB2777]"
                      />
                      <span className={isChecked ? "text-[#082567] dark:text-white" : ""}>
                        {item.label}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* Right: Structured Feedback Notes */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:col-span-7">
          {/* Timestamped Notes */}
          <div className="rounded-xl border border-[#082567]/15 bg-[var(--iw-surface-alt)] p-4 dark:border-[#082567]/35 md:col-span-2">
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#DB2777]">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              Timestamped Notes ({review.timestampedNotes.length})
            </p>
            <ul className="mt-3 space-y-2">
              {review.timestampedNotes.map((note) => (
                <li
                  key={note.id}
                  className="flex items-start gap-2.5 text-xs font-medium text-[#334155] dark:text-[#CBD5E1]"
                >
                  <span className="shrink-0 rounded-md bg-[var(--dash-accent-soft)] px-2 py-0.5 font-bold text-[#DB2777] tabular-nums">
                    {note.time}
                  </span>
                  <span>{note.text}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Strengths */}
          <div className="rounded-xl border border-[#082567]/15 bg-[var(--iw-surface-alt)] p-4 dark:border-[#082567]/35">
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#082567] dark:text-white">
              <Sparkles className="h-3.5 w-3.5 text-[#DB2777]" aria-hidden="true" />
              Strengths
            </p>
            <ul className="mt-2.5 space-y-2">
              {review.strengths.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 text-xs leading-relaxed text-[#334155] dark:text-[#CBD5E1]"
                >
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#DB2777]" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Required Revisions */}
          <div className="rounded-xl border border-[#082567]/15 bg-[var(--iw-surface-alt)] p-4 dark:border-[#082567]/35">
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#082567] dark:text-white">
              <AlertCircle className="h-3.5 w-3.5 text-[#DB2777]" aria-hidden="true" />
              Required Revisions
            </p>
            <ul className="mt-2.5 space-y-2">
              {review.requiredRevisions.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 text-xs leading-relaxed text-[#334155] dark:text-[#CBD5E1]"
                >
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#DB2777]" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Inline Revision Request Box */}
      {requestBoxOpen && (
        <form
          onSubmit={handleSubmitChanges}
          className="mt-4 flex flex-col gap-2.5 rounded-xl border-2 border-[#DB2777] bg-[var(--iw-surface-alt)] p-4 sm:flex-row"
        >
          <input
            value={revisionNote}
            onChange={(e) => setRevisionNote(e.target.value)}
            placeholder="Describe revision needed (e.g. 0:18 — soften transition audio)..."
            aria-label="Revision note"
            className="h-10 flex-1 rounded-xl border border-[#082567]/20 bg-[var(--iw-surface)] px-3.5 text-xs font-medium text-[#082567] placeholder:text-[#64748B] focus:border-[#DB2777] focus:outline-none dark:border-[#082567]/40 dark:text-white"
          />
          <button
            type="submit"
            className="h-10 shrink-0 rounded-full bg-[#DB2777] px-5 text-xs font-bold text-white hover:bg-[#BE185D]"
          >
            Send Revision Note
          </button>
        </form>
      )}

      {/* Action Buttons */}
      <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5 border-t border-[#082567]/15 pt-4 dark:border-[#082567]/35">
        <button
          type="button"
          onClick={() => onOpenPreview(review)}
          className="inline-flex h-10 items-center gap-1.5 rounded-full border-2 border-[#082567]/20 bg-[var(--iw-surface)] px-4 text-xs font-bold text-[#082567] transition-colors hover:border-[#DB2777] hover:text-[#DB2777] dark:border-[#082567]/40 dark:text-white"
        >
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          Open Full Preview
        </button>

        <button
          type="button"
          onClick={() => setRequestBoxOpen((prev) => !prev)}
          className="inline-flex h-10 items-center gap-1.5 rounded-full border-2 border-[#DB2777] bg-[var(--dash-accent-soft)] px-4 text-xs font-bold text-[#DB2777] transition-colors hover:opacity-90"
        >
          <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
          Request Changes
        </button>

        <button
          type="button"
          onClick={handleApproveClick}
          className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#DB2777] px-5 text-xs font-bold text-white transition-colors hover:bg-[#BE185D]"
        >
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          {isApproved ? "Approved" : "Approve Deliverable"}
        </button>
      </div>
    </section>
  );
}
