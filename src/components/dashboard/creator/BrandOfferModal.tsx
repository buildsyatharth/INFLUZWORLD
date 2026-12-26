"use client";

import { useEffect } from "react";
import { Calendar, Check, CheckCircle2, Hash, Shield, X } from "lucide-react";
import type { BrandOfferDetail } from "@/lib/creator-dashboard-data";

type BrandOfferModalProps = {
  offer: BrandOfferDetail | null;
  onClose: () => void;
  onAccept: (offer: BrandOfferDetail) => void;
  onDecline: (offer: BrandOfferDetail) => void;
  onReply: (offer: BrandOfferDetail) => void;
};

/**
 * Full offer details modal showing goal, deliverables, timeline, usage rights,
 * mandatory do's/don'ts, and creator's payout only (zero fee or split info).
 */
export default function BrandOfferModal({
  offer,
  onClose,
  onAccept,
  onDecline,
  onReply,
}: BrandOfferModalProps) {
  useEffect(() => {
    if (!offer) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [offer, onClose]);

  if (!offer) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="brand-offer-title"
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92vh] w-full max-w-[640px] overflow-y-auto rounded-2xl border-2 border-[#082567]/25 bg-[var(--iw-surface)] p-6 text-[#334155] dark:border-[#082567]/50 dark:text-[#CBD5E1] sm:p-7"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#082567]/15 pb-4 dark:border-[#082567]/35">
          <div>
            <span className="inline-flex rounded-full bg-[var(--dash-accent-soft)] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-[#DB2777]">
              Offer Details · Demo
            </span>
            <h2
              id="brand-offer-title"
              className="mt-2 text-2xl font-extrabold tracking-tight text-[#082567] dark:text-white"
            >
              {offer.brand}
            </h2>
            <p className="mt-0.5 text-sm font-semibold text-[#64748B] dark:text-[#94A3B8]">
              {offer.campaignTitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close offer details"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-[#082567]/20 bg-[var(--iw-surface-alt)] text-[#082567] hover:border-[#DB2777] dark:border-[#082567]/40 dark:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Your Payout Strip — strictly creator payout only */}
        <div className="mt-5 flex items-center justify-between rounded-xl border-2 border-[#DB2777]/35 bg-[var(--dash-accent-soft)] px-4 py-3.5">
          <span className="text-xs font-bold uppercase tracking-[0.08em] text-[#082567] dark:text-white">
            Your Payout
          </span>
          <span className="text-2xl font-black text-[#DB2777] tabular-nums">
            ₹{offer.payoutInr.toLocaleString("en-IN")}
          </span>
        </div>

        {/* Brief Summary */}
        <div className="mt-5 space-y-5 text-sm">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B] dark:text-[#94A3B8]">
              Campaign Goal &amp; Brief Summary
            </p>
            <p className="mt-1.5 leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
              {offer.goal}
            </p>
          </div>

          {/* Deliverables */}
          <div className="rounded-xl border border-[#082567]/15 bg-[var(--iw-surface-alt)] p-4 dark:border-[#082567]/35">
            <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B] dark:text-[#94A3B8]">
              Deliverables
            </p>
            <ul className="mt-2.5 space-y-2">
              {offer.deliverables.map((item) => (
                <li key={item} className="flex items-start gap-2 text-xs font-semibold text-[#082567] dark:text-white">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#DB2777]" strokeWidth={2.8} aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Timeline & Deadlines */}
          <div>
            <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B] dark:text-[#94A3B8]">
              <Calendar className="h-3.5 w-3.5 text-[#DB2777]" aria-hidden="true" />
              Timeline &amp; Deadlines
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {[
                { label: "Draft Due", value: offer.draftDue },
                { label: "Review Window", value: offer.reviewWindow },
                { label: "Publish Date", value: offer.publishDate },
              ].map((row) => (
                <div
                  key={row.label}
                  className="rounded-xl border border-[#082567]/15 bg-[var(--iw-surface-alt)] p-3 dark:border-[#082567]/35"
                >
                  <p className="text-[10px] font-bold uppercase tracking-[0.06em] text-[#64748B] dark:text-[#94A3B8]">
                    {row.label}
                  </p>
                  <p className="mt-0.5 text-xs font-extrabold text-[#082567] tabular-nums dark:text-white">
                    {row.value}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Usage Rights & Requirements */}
          <div className="space-y-3 rounded-xl border border-[#082567]/15 bg-[var(--iw-surface-alt)] p-4 dark:border-[#082567]/35">
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B] dark:text-[#94A3B8]">
              <Shield className="h-3.5 w-3.5 text-[#DB2777]" aria-hidden="true" />
              Usage Rights &amp; Requirements
            </p>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 font-bold text-[#082567] dark:text-white">
                <Hash className="h-3.5 w-3.5 text-[#DB2777]" aria-hidden="true" />
                {offer.hashtags.join(" ")}
              </span>
              <span className="text-[#64748B] dark:text-[#94A3B8]">· Tag {offer.tags}</span>
            </div>
            <p className="text-xs font-medium text-[#334155] dark:text-[#CBD5E1]">
              <strong className="text-[#082567] dark:text-white">Exclusivity:</strong>{" "}
              {offer.exclusivity}
            </p>

            <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#082567] dark:text-white">
                  Do&apos;s
                </p>
                <ul className="mt-1.5 space-y-1 text-xs text-[#334155] dark:text-[#CBD5E1]">
                  {offer.dos.map((d) => (
                    <li key={d}>• {d}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#DB2777]">
                  Don&apos;ts
                </p>
                <ul className="mt-1.5 space-y-1 text-xs text-[#334155] dark:text-[#CBD5E1]">
                  {offer.donts.map((d) => (
                    <li key={d}>• {d}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5 border-t border-[#082567]/15 pt-4 dark:border-[#082567]/35">
          <button
            type="button"
            onClick={() => onDecline(offer)}
            className="h-10 rounded-full border-2 border-[#082567]/20 bg-[var(--iw-surface)] px-4 text-xs font-bold text-[#334155] hover:border-rose-500 hover:text-rose-600 dark:border-[#082567]/40 dark:text-[#CBD5E1]"
          >
            Decline
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onReply(offer);
            }}
            className="h-10 rounded-full border-2 border-[#082567]/20 bg-[var(--iw-surface)] px-4 text-xs font-bold text-[#082567] hover:border-[#DB2777] hover:text-[#DB2777] dark:border-[#082567]/40 dark:text-white"
          >
            Reply Direct
          </button>
          <button
            type="button"
            onClick={() => onAccept(offer)}
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#DB2777] px-5 text-xs font-bold text-white hover:bg-[#BE185D]"
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Accept Offer
          </button>
        </div>
      </div>
    </div>
  );
}
