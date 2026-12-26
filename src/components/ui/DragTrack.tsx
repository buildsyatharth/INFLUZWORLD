"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, GripHorizontal } from "lucide-react";

type DragTrackProps = {
  children: React.ReactNode;
  label?: string;
  className?: string;
};

/**
 * Smooth pointer-draggable horizontal track with calculated constraints and nudge buttons.
 */
export default function DragTrack({
  children,
  label = "Drag left to explore",
  className = "",
}: DragTrackProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [maxDrag, setMaxDrag] = useState(0);
  const [xPos, setXPos] = useState(0);

  useEffect(() => {
    const measure = () => {
      const vp = viewportRef.current;
      const tr = trackRef.current;
      if (!vp || !tr) return;
      const overflow = Math.max(0, tr.scrollWidth - vp.clientWidth);
      setMaxDrag(overflow);
      setXPos((prev) => Math.max(-overflow, Math.min(0, prev)));
    };

    measure();
    window.addEventListener("resize", measure);
    const timer = window.setTimeout(measure, 250);
    return () => {
      window.removeEventListener("resize", measure);
      window.clearTimeout(timer);
    };
  }, [children]);

  const nudge = (delta: number) => {
    setXPos((prev) => Math.max(-maxDrag, Math.min(0, prev + delta)));
  };

  return (
    <div className={className}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--iw-muted)]">
          <GripHorizontal className="h-4 w-4 text-[#2EF2C9]" aria-hidden="true" />
          {label}
        </span>
        {maxDrag > 0 && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => nudge(300)}
              disabled={xPos >= -4}
              aria-label="Scroll left"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-[var(--iw-border)] bg-[var(--iw-surface)] text-[var(--iw-text)] transition-colors hover:border-[#2EF2C9] disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => nudge(-300)}
              disabled={xPos <= -maxDrag + 4}
              aria-label="Scroll right"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-[var(--iw-border)] bg-[var(--iw-surface)] text-[var(--iw-text)] transition-colors hover:border-[#2EF2C9] disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      <div ref={viewportRef} className="overflow-x-clip py-2">
        <motion.div
          ref={trackRef}
          drag="x"
          dragConstraints={{ left: -maxDrag, right: 0 }}
          dragElastic={0.1}
          animate={{ x: xPos }}
          onDragEnd={(_, info) => {
            const target = xPos + info.offset.x;
            setXPos(Math.max(-maxDrag, Math.min(0, target)));
          }}
          transition={{ type: "spring", stiffness: 260, damping: 28 }}
          className="flex w-max cursor-grab items-stretch gap-5 active:cursor-grabbing"
        >
          {children}
        </motion.div>
      </div>
    </div>
  );
}
