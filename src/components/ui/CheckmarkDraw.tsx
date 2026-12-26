"use client";

import { motion, useReducedMotion } from "framer-motion";

type CheckmarkDrawProps = {
  className?: string;
  strokeWidth?: number;
  delay?: number;
};

/**
 * Animated SVG stroke-dashoffset checkmark drawn when scrolled into view.
 */
export default function CheckmarkDraw({
  className = "h-3.5 w-3.5",
  strokeWidth = 3,
  delay = 0.08,
}: CheckmarkDrawProps) {
  const prefersReduced = useReducedMotion();

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <motion.path
        d="M5 13l4.5 4.5L19 7.5"
        initial={prefersReduced ? { pathLength: 1 } : { pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={
          prefersReduced
            ? { duration: 0 }
            : { duration: 0.42, delay, ease: [0.22, 1, 0.36, 1] }
        }
      />
    </svg>
  );
}
