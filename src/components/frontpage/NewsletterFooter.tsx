"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useCallback, useState } from "react";
import {
  REVEAL_EASE,
  VIEWPORT_ONCE,
  staggerContainer,
  staggerItem,
} from "./motion";

export default function NewsletterFooter() {
  const reducedMotion = useReducedMotion() ?? false;
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error" | "duplicate">("idle");
  const [email, setEmail] = useState("");
  const [submittedEmails, setSubmittedEmails] = useState<Set<string>>(() => {
    if (typeof window === "undefined") return new Set();
    try {
      const raw = localStorage.getItem("influzworld:newsletter");
      return raw ? new Set(JSON.parse(raw)) : new Set();
    } catch {
      return new Set();
    }
  });

  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    const value = email.trim();
    if (!EMAIL_REGEX.test(value)) {
      setStatus("error");
      return;
    }
    if (submittedEmails.has(value.toLowerCase())) {
      setStatus("duplicate");
      return;
    }
    setStatus("loading");
    // Simulate network delay
    const t = setTimeout(() => {
      setSubmittedEmails((prev) => {
        const next = new Set(prev);
        next.add(value.toLowerCase());
        try {
          localStorage.setItem("influzworld:newsletter", JSON.stringify([...next]));
        } catch {
          // localStorage unavailable — state still works.
        }
        return next;
      });
      setStatus("success");
      setEmail("");
      clearTimeout(t);
    }, 800);
    return () => clearTimeout(t);
  }, [email, submittedEmails]);

  const statusText =
    status === "success"
      ? "Thanks — you're subscribed."
      : status === "duplicate"
        ? "This email is already subscribed."
        : status === "error"
          ? "Please enter a valid email address."
          : "";

  return (
    <section className="fw-newsletter-footer">
      <motion.div
        className="fw-newsletter"
        initial={reducedMotion ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={VIEWPORT_ONCE}
        transition={{ duration: 0.6, ease: REVEAL_EASE }}
      >
        <span className="fw-newsletter-eyebrow">Newsletter</span>
        <h2 className="fw-newsletter-title">New briefs every week.</h2>
        <p className="fw-newsletter-body">
          Subscribe to receive campaign briefs, editor spotlights, and
          compliance notes for Indian creators and D2C brands.
        </p>
        <form className="fw-newsletter-form" onSubmit={handleSubmit} noValidate>
          <input
            type="email"
            className="fw-newsletter-input"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={status === "loading"}
            aria-label="Email address"
            required
          />
          <button
            type="submit"
            className="fw-newsletter-btn"
            disabled={status === "loading"}
          >
            {status === "loading" ? "Subscribing…" : "Subscribe"}
          </button>
        </form>
        {status !== "idle" && (
          <p className="fw-newsletter-status" role="status" aria-live="polite">
            {statusText}
          </p>
        )}
      </motion.div>

      <footer className="fw-footer">
        <motion.div
          className="fw-footer-wordmark"
          aria-hidden="true"
          initial={reducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: 0.6, ease: REVEAL_EASE }}
        >
          Influzworld
        </motion.div>

        <motion.div
          className="fw-footer-grid"
          variants={reducedMotion ? undefined : staggerContainer}
          initial={reducedMotion ? false : "hidden"}
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
        >
          <motion.div className="fw-footer-col" variants={reducedMotion ? undefined : staggerItem}>
            <p className="fw-footer-col-heading" style={{ color: "var(--saffron)" }}>Platform</p>
            <a href="/" className="fw-footer-link">Browse</a>
            <a href="#creators" className="fw-footer-link">Create</a>
            <a href="/campaigns" className="fw-footer-link">Briefs</a>
            <a href="#creators" className="fw-footer-link">Talents</a>
          </motion.div>
          <motion.div className="fw-footer-col" variants={reducedMotion ? undefined : staggerItem}>
            <p className="fw-footer-col-heading" style={{ color: "var(--rose)" }}>Company</p>
            <a href="#about" className="fw-footer-link">About</a>
            <a href="#journal" className="fw-footer-link">Journal</a>
            <a href="#" className="fw-footer-link" onClick={(e) => { e.preventDefault(); alert("Coming soon"); }}>Careers</a>
            <a href="#" className="fw-footer-link" onClick={(e) => { e.preventDefault(); alert("Coming soon"); }}>Press</a>
          </motion.div>
          <motion.div className="fw-footer-col" variants={reducedMotion ? undefined : staggerItem}>
            <p className="fw-footer-col-heading" style={{ color: "var(--teal)" }}>Support</p>
            <a href="#" className="fw-footer-link" onClick={(e) => { e.preventDefault(); alert("Coming soon"); }}>Help center</a>
            <a href="#" className="fw-footer-link" onClick={(e) => { e.preventDefault(); alert("Coming soon"); }}>Contact us</a>
            <a href="#/terms" className="fw-footer-link">Terms of service</a>
            <a href="#/privacy" className="fw-footer-link">Privacy policy</a>
          </motion.div>
          <motion.div className="fw-footer-col" variants={reducedMotion ? undefined : staggerItem}>
            <p className="fw-footer-col-heading" style={{ color: "var(--emerald)" }}>Legal</p>
            <a href="#" className="fw-footer-link" onClick={(e) => { e.preventDefault(); alert("Coming soon"); }}>Copyright</a>
            <a href="#" className="fw-footer-link" onClick={(e) => { e.preventDefault(); alert("Coming soon"); }}>Licensing</a>
            <a href="#" className="fw-footer-link" onClick={(e) => { e.preventDefault(); alert("Coming soon"); }}>Community guidelines</a>
            <a href="#" className="fw-footer-link" onClick={(e) => { e.preventDefault(); alert("Coming soon"); }}>Status</a>
          </motion.div>
        </motion.div>

        <div className="fw-footer-bottom">
          <p className="fw-footer-copyright">
            © 2026 Influzworld. All rights reserved.
          </p>
          <div className="fw-footer-made">
            <span className="fw-footer-made-text">Made in India</span>
            <div className="fw-footer-social" aria-label="Instagram">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" stroke="currentColor" strokeWidth="2" fill="none" />
                <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2" fill="none" />
              </svg>
            </div>
            <div className="fw-footer-social" aria-label="Twitter">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M23 3a10.9 10.9 0 0 1 -3.14 1.53 4.48 4.48 0 0 0 -7.86 3v1A10.9 10.9 0 0 1 3 4.5a10.9 10.9 0 0 1 16.17 9.31 4.8 4.8 0 0 0 -0.66 -2.14 10.9 10.9 0 0 1 1.3 -3.96 10.9 10.9 0 0 1 -4.11 -3.87 4.48 4.48 0 0 0 -2.05 -0.77" stroke="currentColor" strokeWidth="2" fill="none" />
              </svg>
            </div>
            <div className="fw-footer-social" aria-label="YouTube">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M23.49 6.69a10.9 10.9 0 0 1 -3.86 2 10.9 10.9 0 0 1 -3.35 -1 10.9 10.9 0 0 1 -3.69 0 10.9 10.9 0 0 1 -3.35 1A10.9 10.9 0 0 1 2 6.69v10.6a10.9 10.9 0 0 1 3.86 2 10.9 10.9 0 0 1 3.35 1 10.9 10.9 0 0 1 3.69 0 10.9 10.9 0 0 1 3.35 -1A10.9 10.9 0 0 1 23 17.3v-10.6z" stroke="currentColor" strokeWidth="2" fill="none" />
                <polygon points="10 15 15 12 10 9" stroke="currentColor" strokeWidth="2" fill="currentColor" />
              </svg>
            </div>
          </div>
          <button
            type="button"
            className="fw-footer-back-to-top"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Back to top"
          >
            Back to top
          </button>
        </div>
      </footer>
    </section>
  );
}
