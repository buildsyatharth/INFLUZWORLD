"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

export type CarouselDepthSlide = {
  id: string;
  content: React.ReactNode;
};

/**
 * 3D perspective depth carousel where the active card sits sharp/centered and neighbors recede.
 */
export default function CarouselDepth({
  slides,
  initialIndex = 1,
}: {
  slides: readonly CarouselDepthSlide[];
  initialIndex?: number;
}) {
  const [active, setActive] = useState(
    Math.min(Math.max(initialIndex, 0), Math.max(slides.length - 1, 0))
  );

  const count = slides.length;
  const go = (dir: -1 | 1) => {
    setActive((prev) => (prev + dir + count) % count);
  };

  return (
    <div className="relative">
      <div
        className="relative mx-auto flex min-h-[395px] items-center justify-center overflow-x-clip px-2 py-6"
        style={{ perspective: "1200px" }}
      >
        {slides.map((slide, idx) => {
          let offset = idx - active;
          if (offset > count / 2) offset -= count;
          if (offset < -count / 2) offset += count;

          const isActive = offset === 0;
          const clamped = Math.max(-1, Math.min(1, offset));

          return (
            <motion.div
              key={slide.id}
              onClick={() => {
                if (!isActive) setActive(idx);
              }}
              animate={{
                x: `${clamped * 58}%`,
                scale: isActive ? 1 : 0.86,
                rotateY: clamped * -12,
                opacity: isActive ? 1 : 0.72,
                zIndex: isActive ? 30 : 10,
              }}
              transition={{ type: "spring", stiffness: 260, damping: 26 }}
              style={{
                filter: isActive ? "blur(0px)" : "blur(1.4px)",
                transformStyle: "preserve-3d",
              }}
              className={`absolute w-[min(370px,86vw)] ${
                isActive ? "cursor-default" : "cursor-pointer"
              }`}
            >
              {slide.content}
            </motion.div>
          );
        })}
      </div>

      {/* Controls */}
      <div className="mt-2 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => go(-1)}
          aria-label="Previous marketplace role"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-[var(--iw-border)] bg-[var(--iw-surface)] text-[var(--iw-text)] shadow-[3px_3px_0px_var(--iw-shadow-neutral)] transition-all hover:border-[#2EF2C9] hover:text-[var(--iw-accent-text)]"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="flex items-center gap-2" role="tablist" aria-label="Marketplace slides">
          {slides.map((slide, idx) => {
            const selected = idx === active;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-label={`Slide ${idx + 1}`}
                onClick={() => setActive(idx)}
                className={`h-2.5 rounded-full border border-[var(--iw-border)] transition-all ${
                  selected ? "w-8 bg-[#2EF2C9]" : "w-2.5 bg-[var(--iw-surface)]"
                }`}
              />
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => go(1)}
          aria-label="Next marketplace role"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-[var(--iw-border)] bg-[var(--iw-surface)] text-[var(--iw-text)] shadow-[3px_3px_0px_var(--iw-shadow-neutral)] transition-all hover:border-[#2EF2C9] hover:text-[var(--iw-accent-text)]"
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
