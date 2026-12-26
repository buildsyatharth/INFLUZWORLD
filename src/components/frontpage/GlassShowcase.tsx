"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { gsap, useGSAP } from "@/lib/gsap";
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Layers,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import GlassCard from "@/components/shared/GlassCard";
import { REVEAL_EASE, VIEWPORT_ONCE } from "./motion";

const SHOWCASE_ROLES = [
  {
    id: "creator",
    eyebrow: "Creators",
    title: "Create without chasing payouts",
    href: "/auth?role=creator",
    cta: "Join as Creator",
    accent: "#8CC6C5",
    glare: "rgba(242, 200, 247, 0.2)",
    Icon: Sparkles,
    points: [
      "10K–100K follower tier",
      "Indian cities & languages",
      "48-hour managed edits",
    ],
    badge: "Direct Role Access",
    roseBadge: true,
    elevated: false,
  },
  {
    id: "freelancer",
    eyebrow: "Editors & Freelancers",
    title: "48-hour managed production",
    href: "/auth?role=freelancer",
    cta: "Join as Freelancer",
    accent: "#8CC6C5",
    glare: "rgba(121, 115, 211, 0.26)",
    Icon: Clock,
    points: [
      "Vetted professionals",
      "Timestamped review loops",
      "48-hour turnaround",
    ],
    badge: "Live · 48h SLA",
    roseBadge: false,
    elevated: true,
  },
  {
    id: "brand",
    eyebrow: "Brands",
    title: "Campaigns backed by escrow",
    href: "/auth?role=brand",
    cta: "Join as Brand",
    accent: "#F2C8F7",
    glare: "rgba(140, 198, 197, 0.2)",
    Icon: ShieldCheck,
    points: [
      "60 / 20 / 20 escrow split",
      "GST/TDS-compliant invoicing",
      "Structured campaign briefs",
    ],
    badge: "Escrow Protected",
    roseBadge: true,
    elevated: false,
  },
] as const;

const ORBS = [
  {
    className:
      "-top-24 -left-20 h-[420px] w-[420px] bg-[#7973D3]/18 md:h-[520px] md:w-[520px]",
    animate: { x: [0, 32, -14, 0], y: [0, 24, -18, 0], scale: [1, 1.06, 0.96, 1] },
    duration: 18,
  },
  {
    className:
      "top-1/3 -right-24 h-[380px] w-[380px] bg-[#F2C8F7]/15 md:h-[480px] md:w-[480px]",
    animate: { x: [0, -36, 16, 0], y: [0, -24, 18, 0], scale: [1, 0.96, 1.08, 1] },
    duration: 21,
  },
  {
    className:
      "-bottom-28 left-1/3 h-[360px] w-[360px] bg-[#8CC6C5]/15 md:h-[460px] md:w-[460px]",
    animate: { x: [0, 26, -28, 0], y: [0, -20, 14, 0], scale: [1, 1.05, 0.97, 1] },
    duration: 24,
  },
];

/**
 * Interactive BRANDKIT 004 glassmorphism showcase layered above the fixed Vanta globe.
 */
export default function GlassShowcase() {
  const reducedMotion = useReducedMotion() ?? false;
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (reducedMotion) return;

      gsap.from(".gsap-showcase-heading", {
        y: 36,
        opacity: 0,
        duration: 0.75,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".gsap-showcase-heading",
          start: "top 80%",
          toggleActions: "play none none reverse",
        },
      });

      gsap.from(".gsap-feature-card", {
        y: 42,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        stagger: 0.12,
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".gsap-feature-grid",
          start: "top 80%",
          toggleActions: "play none none reverse",
        },
      });
    },
    { scope: sectionRef, dependencies: [reducedMotion] }
  );

  return (
    <section
      ref={sectionRef}
      id="showcase"
      className="relative px-4 py-20 md:px-10 md:py-28"
      aria-labelledby="glass-showcase-heading"
    >
      {/* Subtle Crayola & Classic Rose radial ambient glow */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {ORBS.map((orb, idx) => (
          <motion.div
            key={idx}
            className={`absolute rounded-full blur-[110px] md:blur-[130px] ${orb.className}`}
            animate={reducedMotion ? undefined : orb.animate}
            transition={{
              duration: orb.duration,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      <div className="relative z-10 mx-auto max-w-[1200px]">
        <div className="gsap-showcase-heading mb-14 text-center md:mb-20">
          <span className="fw-eyebrow" style={{ color: "#8CC6C5" }}>
            One Workspace · Three Roles
          </span>
          <h2
            id="glass-showcase-heading"
            className="fw-section-title"
            style={{
              fontFamily: "var(--home-serif)",
              fontStyle: "italic",
              fontWeight: 300,
              color: "#F9EBD8",
            }}
          >
            Where talent meets brands
          </h2>
          <p
            className="mx-auto mt-4 max-w-[60ch] text-base md:text-lg"
            style={{ color: "rgba(249, 235, 216, 0.72)" }}
          >
            India&apos;s marketplace connecting creators, vetted editors and brands:
            48-hour managed edits, escrow-backed payouts and GST/TDS-compliant
            invoicing at every step.
          </p>
        </div>

        <div className="gsap-feature-grid grid grid-cols-1 items-stretch gap-6 lg:grid-cols-3 lg:gap-7">
          {SHOWCASE_ROLES.map((item) => {
            const Icon = item.Icon;
            return (
              <div
                key={item.id}
                className={`gsap-feature-card ${item.elevated ? "lg:-translate-y-4" : ""}`}
              >
                <GlassCard
                  maxTilt={10}
                  glareColor={item.glare}
                  contentClassName="p-7 md:p-8"
                  className={item.elevated ? "border-[#7973D3]/45 bg-white/[0.07]" : ""}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#577F9C]/30 bg-[#577F9C]/15"
                      style={{ color: item.accent }}
                    >
                      <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em]"
                      style={
                        item.roseBadge
                          ? {
                              border: "1px solid rgba(242, 200, 247, 0.35)",
                              backgroundColor: "rgba(242, 200, 247, 0.14)",
                              color: "#F2C8F7",
                            }
                          : {
                              backgroundColor: "#7973D3",
                              color: "#F9EBD8",
                            }
                      }
                    >
                      {item.id === "freelancer" && (
                        <span
                          className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#8CC6C5]"
                          aria-hidden="true"
                        />
                      )}
                      {item.badge}
                    </span>
                  </div>

                  <p
                    className="mt-6 text-xs uppercase tracking-[0.22em]"
                    style={{ color: item.accent, margin: "24px 0 6px 0" }}
                  >
                    {item.eyebrow}
                  </p>
                  <h3
                    className="text-2xl font-light leading-tight tracking-wide md:text-[1.75rem]"
                    style={{ fontFamily: "var(--home-serif)", color: "#F9EBD8" }}
                  >
                    {item.title}
                  </h3>

                  <ul className="mt-6 space-y-3">
                    {item.points.map((point) => (
                      <li
                        key={point}
                        className="flex items-center gap-2.5 text-sm"
                        style={{ color: "rgba(249, 235, 216, 0.84)" }}
                      >
                        <CheckCircle2
                          className="h-4 w-4 shrink-0"
                          strokeWidth={1.8}
                          style={{ color: item.accent }}
                          aria-hidden="true"
                        />
                        <span style={{ color: "rgba(249, 235, 216, 0.84)" }}>
                          {point}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {item.elevated && (
                    <div className="mt-6 rounded-xl border border-[#577F9C]/25 bg-[#131A24]/55 p-3.5">
                      <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.14em]">
                        <span
                          className="inline-flex items-center gap-1.5"
                          style={{ color: "#8CC6C5" }}
                        >
                          <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                          Turnaround
                        </span>
                        <span style={{ color: "#F2C8F7" }}>00h → 48h</span>
                      </div>
                      <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#577F9C]/25">
                        <motion.div
                          className="h-full rounded-full"
                          style={{
                            background:
                              "linear-gradient(90deg, #7973D3 0%, #8CC6C5 65%, #F2C8F7 100%)",
                          }}
                          initial={reducedMotion ? false : { width: "18%" }}
                          whileInView={{ width: "100%" }}
                          viewport={VIEWPORT_ONCE}
                          transition={{ duration: 1.1, ease: REVEAL_EASE }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="mt-auto pt-8">
                    <Link
                      href={item.href}
                      className="inline-flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8CC6C5]"
                      style={
                        item.elevated
                          ? {
                              backgroundColor: "#7973D3",
                              color: "#F9EBD8",
                              boxShadow: "0 8px 26px rgba(121, 115, 211, 0.35)",
                              textDecoration: "none",
                            }
                          : {
                              border: "1px solid rgba(87, 127, 156, 0.3)",
                              backgroundColor: "rgba(255, 255, 255, 0.05)",
                              color: "#F9EBD8",
                              textDecoration: "none",
                            }
                      }
                    >
                      <span style={{ color: "#F9EBD8" }}>{item.cta}</span>
                      <ArrowUpRight
                        className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        style={{ color: item.elevated ? "#F9EBD8" : "#8CC6C5" }}
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </GlassCard>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
