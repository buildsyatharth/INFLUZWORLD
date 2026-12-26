"use client";

import { useState } from "react";
import { motion, useMotionValue, useTransform } from "framer-motion";
import { Bookmark, Check, X } from "lucide-react";

type SwipeActionCardProps = {
  children: React.ReactNode;
  onShortlist: () => void;
  onDismiss: () => void;
  onSave?: () => void;
  className?: string;
};

/**
 * Pointer/touch swipeable card revealing quick Shortlist (right) and Dismiss (left) actions.
 */
export default function SwipeActionCard({
  children,
  onShortlist,
  onDismiss,
  onSave,
  className = "",
}: SwipeActionCardProps) {
  const x = useMotionValue(0);
  const rightBg = useTransform(x, [0, 90], [0, 1]);
  const leftBg = useTransform(x, [-90, 0], [1, 0]);
  const [status, setStatus] = useState<"idle" | "shortlisted" | "dismissed">("idle");

  const triggerShortlist = () => {
    setStatus("shortlisted");
    onShortlist();
  };

  const triggerDismiss = () => {
    setStatus("dismissed");
    onDismiss();
  };

  return (
    <div className={`relative overflow-hidden rounded-[24px] ${className}`}>
      {/* Right swipe reveal (Shortlist) */}
      <motion.div
        style={{ opacity: rightBg }}
        aria-hidden="true"
        className="absolute inset-0 flex items-center justify-start rounded-[24px] bg-[#2EF2C9] px-5 text-sm font-bold text-[#0E1117]"
      >
        <span className="inline-flex items-center gap-1.5">
          <Check className="h-4 w-4" strokeWidth={2.8} />
          Shortlist
        </span>
      </motion.div>

      {/* Left swipe reveal (Dismiss) */}
      <motion.div
        style={{ opacity: leftBg }}
        aria-hidden="true"
        className="absolute inset-0 flex items-center justify-end rounded-[24px] bg-[#082567] px-5 text-sm font-bold text-[#F4F7FA]"
      >
        <span className="inline-flex items-center gap-1.5">
          <X className="h-4 w-4" strokeWidth={2.8} />
          Dismiss
        </span>
      </motion.div>

      <motion.div
        style={{ x }}
        drag="x"
        dragConstraints={{ left: -120, right: 120 }}
        dragSnapToOrigin
        dragElastic={0.2}
        onDragEnd={(_, info) => {
          if (info.offset.x > 75) {
            triggerShortlist();
          } else if (info.offset.x < -75) {
            triggerDismiss();
          }
        }}
        className="relative z-10 flex h-full cursor-grab flex-col rounded-[24px] border-2 border-[var(--iw-border)] bg-[var(--iw-surface)] p-5 text-[var(--iw-text)] shadow-[4px_4px_0px_var(--iw-shadow-neutral)] active:cursor-grabbing"
      >
        {children}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-[var(--iw-dashed)] pt-3">
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--iw-muted)]">
            {status === "shortlisted"
              ? "Shortlisted"
              : status === "dismissed"
                ? "Dismissed"
                : "Swipe ← / →"}
          </span>
          <div className="flex items-center gap-1.5">
            {onSave && (
              <button
                type="button"
                onClick={onSave}
                aria-label="Save brief"
                className="inline-flex h-7 items-center gap-1 rounded-full border border-[var(--iw-border)] bg-[var(--iw-surface-alt)] px-2.5 text-[11px] font-semibold text-[var(--iw-text)] transition-colors hover:border-[#2EF2C9]"
              >
                <Bookmark className="h-3 w-3" aria-hidden="true" />
                Save
              </button>
            )}
            <button
              type="button"
              onClick={triggerShortlist}
              aria-label="Shortlist brief"
              className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#0E1117] bg-[#2EF2C9] text-[#0E1117] transition-transform hover:scale-105"
            >
              <Check className="h-3.5 w-3.5" strokeWidth={2.6} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={triggerDismiss}
              aria-label="Dismiss brief"
              className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[var(--iw-border)] bg-[#082567] text-[#F4F7FA] transition-transform hover:scale-105"
            >
              <X className="h-3.5 w-3.5" strokeWidth={2.6} aria-hidden="true" />
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
