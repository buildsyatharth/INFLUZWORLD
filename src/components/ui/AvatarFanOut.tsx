"use client";

import { useState } from "react";
import { motion } from "framer-motion";

export type AvatarFanItem = {
  id: string;
  initials: string;
  label: string;
  bgClass: string;
};

/**
 * Clustered circular avatars that fan out with rotation, translation, and z-index lift on hover.
 */
export default function AvatarFanOut({
  items,
  caption,
}: {
  items: readonly AvatarFanItem[];
  caption?: string;
}) {
  const [fanned, setFanned] = useState(false);

  return (
    <div
      onMouseEnter={() => setFanned(true)}
      onMouseLeave={() => setFanned(false)}
      onFocus={() => setFanned(true)}
      onBlur={() => setFanned(false)}
      tabIndex={0}
      aria-label={caption ?? "Team avatars"}
      className="inline-flex cursor-pointer items-center gap-3 rounded-full border-2 border-[var(--iw-border)] bg-[var(--iw-surface)] px-3.5 py-2 shadow-[3px_3px_0px_#082567] outline-none focus-visible:ring-2 focus-visible:ring-[#2EF2C9]"
    >
      <div className="relative flex h-10 items-center" style={{ width: `${items.length * 26 + 20}px` }}>
        {items.map((item, idx) => {
          const mid = (items.length - 1) / 2;
          const offset = idx - mid;
          return (
            <motion.span
              key={item.id}
              title={item.label}
              animate={
                fanned
                  ? {
                      x: idx * 32 + offset * 4,
                      y: Math.abs(offset) * -2 - 2,
                      rotate: offset * 7,
                      scale: 1.08,
                      zIndex: idx + 10,
                    }
                  : {
                      x: idx * 22,
                      y: 0,
                      rotate: 0,
                      scale: 1,
                      zIndex: items.length - idx,
                    }
              }
              transition={{ type: "spring", stiffness: 320, damping: 24 }}
              className={`absolute left-0 inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-[var(--iw-border)] font-mono text-xs font-bold shadow-[2px_2px_0px_rgba(0,0,0,0.28)] ${item.bgClass}`}
            >
              {item.initials}
            </motion.span>
          );
        })}
      </div>
      {caption && (
        <span className="hidden pr-1 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--iw-muted)] sm:inline">
          {caption}
        </span>
      )}
    </div>
  );
}
