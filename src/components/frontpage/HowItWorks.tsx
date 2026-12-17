"use client";

import { useEffect, useState } from "react";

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
  const [lineDrawn, setLineDrawn] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setLineDrawn(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3, rootMargin: "0px 0px -10% 0px" }
    );
    const el = document.querySelector(".fw-how-line");
    if (el) observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="how-it-works" className="fw-how-it-works">
      <div className="fw-section-head">
        <span className="fw-eyebrow">How it works</span>
        <h2 className="fw-section-title">Four steps, four days at most</h2>
      </div>

      <div className="fw-how-steps">
        <div
          className={`fw-how-line ${lineDrawn ? "fw-how-line--drawn" : ""}`}
          aria-hidden="true"
        />
        <ol className="fw-how-step-list">
          {STEPS.map((step, i) => (
            <li key={step.number} className="fw-how-step">
              <span className="fw-how-number">{step.number}</span>
              <div className="fw-how-content">
                <h3 className="fw-how-step-title">{step.title}</h3>
                <p className="fw-how-step-body">{step.body}</p>
              </div>
              <div className="fw-how-illustration" aria-hidden="true">
                {step.illustration}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
