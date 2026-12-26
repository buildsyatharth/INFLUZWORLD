"use client";

import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;

type NumberOdometerProps = {
  value: string;
  className?: string;
};

/**
 * Smooth rolling digit odometer that animates numeric characters when scrolled into view.
 */
export default function NumberOdometer({
  value,
  className = "",
}: NumberOdometerProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const prefersReduced = useReducedMotion();

  const chars = value.split("");

  return (
    <span
      ref={ref}
      className={`inline-flex items-baseline tabular-nums ${className}`}
      aria-label={value}
    >
      {chars.map((char, idx) => {
        const digit = Number(char);
        const isDigit = char >= "0" && char <= "9" && !Number.isNaN(digit);

        if (!isDigit) {
          return (
            <span key={`${char}-${idx}`} aria-hidden="true">
              {char}
            </span>
          );
        }

        return (
          <span
            key={`${char}-${idx}`}
            aria-hidden="true"
            className="relative inline-block h-[1em] overflow-hidden align-baseline"
          >
            <motion.span
              className="flex flex-col leading-none"
              initial={false}
              animate={{
                y: prefersReduced || inView ? `-${digit}em` : "0em",
              }}
              transition={
                prefersReduced
                  ? { duration: 0 }
                  : {
                      duration: 0.72 + idx * 0.08,
                      ease: [0.22, 1, 0.36, 1],
                    }
              }
            >
              {DIGITS.map((d) => (
                <span key={d} className="block h-[1em] leading-none">
                  {d}
                </span>
              ))}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}
