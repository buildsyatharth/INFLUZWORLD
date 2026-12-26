"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "framer-motion";

const DEFAULT_WORDS = ["Speed", "Precision", "Trust", "Scale", "Impact"];
const DEFAULT_INTERVAL_MS = 2400;
const TRANSITION_EASE = [0.22, 1, 0.36, 1] as const;

type RotatingWordProps = {
  words?: readonly string[];
  intervalMs?: number;
  paused?: boolean;
  className?: string;
};

export default function RotatingWord({
  words = DEFAULT_WORDS,
  intervalMs = DEFAULT_INTERVAL_MS,
  paused = false,
  className = "",
}: RotatingWordProps) {
  const reducedMotion = useSyncExternalStore(
    (onStoreChange) => {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      mq.addEventListener("change", onStoreChange);
      return () => mq.removeEventListener("change", onStoreChange);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );

  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (paused || reducedMotion || words.length < 2) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % words.length);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [paused, reducedMotion, words.length, intervalMs]);

  const currentWord = words[index] ?? words[0];

  return (
    <span
      className={`fw-hero-rotating-wrap relative inline-flex min-w-[9.5ch] items-center justify-center overflow-hidden px-[0.12em] py-[0.04em] align-bottom leading-[1.18] ${className}`}
      aria-live="polite"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={currentWord}
          initial={reducedMotion ? false : { y: "100%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          exit={reducedMotion ? undefined : { y: "-100%", opacity: 0 }}
          transition={
            reducedMotion
              ? { duration: 0 }
              : { duration: 0.45, ease: TRANSITION_EASE }
          }
          className="inline-block whitespace-nowrap font-serif italic font-light"
          style={{
            color: "var(--half-baked, #8CC6C5)",
            fontFamily: "var(--home-serif, 'Cormorant Garamond', Georgia, serif)",
            textShadow: "0 0 28px rgba(121, 115, 211, 0.38)",
          }}
        >
          {currentWord}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
