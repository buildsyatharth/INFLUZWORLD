"use client";

import { motion, useReducedMotion } from "framer-motion";

const STEP_COLORS: Record<string, string> = {
  "1": "var(--saffron)",
  "2": "var(--teal)",
  "3": "var(--rose)",
  "4": "var(--emerald)",
};

const STEPS = [
  {
    number: "1",
    title: "Brief",
    body: "Share your brief: what you need, the platform, and the deadline. We match you with the right creator or editor.",
    illustration: (
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <path d="M20 8h24v48H20z" stroke="currentColor" strokeWidth="2" fill="none" />
        <path d="M8 32h48" stroke="currentColor" strokeWidth="2" fill="none" />
      </svg>
    ),
  },
  {
    number: "2",
    title: "Match",
    body: "We connect you with vetted creators and editors based on your niche, budget, and timeline.",
    illustration: (
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r="18" stroke="currentColor" strokeWidth="2" fill="none" />
        <path d="M20 32l8 8 16-16" stroke="currentColor" strokeWidth="2" fill="none" />
      </svg>
    ),
  },
  {
    number: "3",
    title: "48-hour edit",
    body: "Raw footage becomes final cut in 48 hours, with timestamped review loops along the way.",
    illustration: (
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <rect x="12" y="12" width="40" height="40" rx="4" stroke="currentColor" strokeWidth="2" fill="none" />
        <path d="M24 24h16v16H24z" stroke="currentColor" strokeWidth="2" fill="none" />
      </svg>
    ),
  },
  {
    number: "4",
    title: "Escrow payout",
    body: "Funds are released only when you approve. Every payout includes a GST/TDS-compliant invoice.",
    illustration: (
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <path d="M16 16h32v32H16z" stroke="currentColor" strokeWidth="2" fill="none" />
        <path d="M24 24l8 8 16-16" stroke="currentColor" strokeWidth="2" fill="none" />
      </svg>
    ),
  },
];

export default function HowItWorks() {
  const reducedMotion = useReducedMotion() ?? false;

  return (
    <section id="how-it-works" className="fw-how-it-works">
      <motion.div
        className="fw-section-head"
        initial={reducedMotion ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0, transition: { duration: 0.6 } }}
        viewport={{ once: true }}
      >
        <span className="fw-eyebrow">How it works</span>
        <h2 className="fw-section-title">Four steps, four days at most</h2>
      </motion.div>

      <div className="fw-how-steps">
        <ol className="fw-how-step-list">
          {STEPS.map((step, i) => {
            const color = STEP_COLORS[step.number];
            const initialOffset = i % 2 === 0 ? -56 : 56;

            return (
              <motion.li
                key={step.number}
                className="fw-how-step"
                data-testid={`how-it-works-step-${step.number}`}
                initial={reducedMotion ? { opacity: 1, x: 0 } : { opacity: 0, x: initialOffset }}
                whileInView={{
                  opacity: 1,
                  x: 0,
                  transition: { duration: reducedMotion ? 0 : 0.6, ease: "easeOut" },
                }}
                viewport={{ once: false, amount: 0.3 }}
              >
                <span
                  className="fw-how-number"
                  style={{
                    borderColor: color,
                    color: color,
                    boxShadow: `0 0 20px ${color}`,
                  }}
                >
                  {step.number}
                </span>
                <div className="fw-how-content">
                  <h3 className="fw-how-step-title">{step.title}</h3>
                  <p className="fw-how-step-body">{step.body}</p>
                </div>
                <div
                  className="fw-how-illustration"
                  aria-hidden="true"
                  style={{ borderColor: color }}
                >
                  {step.illustration}
                </div>
              </motion.li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
