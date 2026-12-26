"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { gsap, useGSAP } from "@/lib/gsap";
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  FileCheck2,
  Film,
  Layers,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";

import { REVEAL_EASE, VIEWPORT_ONCE } from "./motion";

const SAMPLE_DEAL_INR = 50_000;

const ESCROW_SPLITS = [
  {
    id: "creator",
    percent: 60,
    label: "Creator Payout",
    amount: SAMPLE_DEAL_INR * 0.6,
    color: "#8CC6C5",
    trigger: "Released on final brand approval of published deliverables.",
    tag: "Escrow Protected · 60%",
  },
  {
    id: "editor",
    percent: 20,
    label: "Editor & Production",
    amount: SAMPLE_DEAL_INR * 0.2,
    color: "#7973D3",
    trigger: "Released when the 48-hour managed edit passes timestamped QA.",
    tag: "Live SLA · 48h",
  },
  {
    id: "platform",
    percent: 20,
    label: "Platform & Compliance",
    amount: SAMPLE_DEAL_INR * 0.2,
    color: "#F2C8F7",
    trigger: "Covers escrow custody, dispute mediation, and GST/TDS invoicing.",
    tag: "Escrow Protected · GST/TDS",
  },
] as const;

const SLA_STAGES = [
  {
    hour: "00h",
    title: "Raw Upload",
    detail: "Creator uploads raw footage & campaign brief specs.",
    Icon: Film,
  },
  {
    hour: "12h",
    title: "Rough Cut",
    detail: "Vetted editor delivers pacing, hooks, and captions.",
    Icon: Layers,
  },
  {
    hour: "30h",
    title: "Timestamped Review",
    detail: "Frame-accurate feedback loop in one shared workspace.",
    Icon: Sparkles,
  },
  {
    hour: "48h",
    title: "Final Master",
    detail: "Color-graded export locked and queued for escrow release.",
    Icon: CheckCircle2,
  },
] as const;

const ROLE_SHORTCUTS = [
  { label: "Creator", href: "/auth?role=creator", color: "#8CC6C5" },
  { label: "Freelancer", href: "/auth?role=freelancer", color: "#F2C8F7" },
  { label: "Brand", href: "/auth?role=brand", color: "#F9EBD8" },
] as const;

type BentoCardProps = {
  children: React.ReactNode;
  className?: string;
  glowColor?: string;
  reducedMotion: boolean;
  extraClass?: string;
};

function BentoCard({
  children,
  className = "",
  glowColor = "121 115 211",
  reducedMotion,
  extraClass = "",
}: BentoCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el || reducedMotion) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
    el.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      style={{ "--bento-glow": glowColor } as React.CSSProperties}
      className={`fw-bento-card gsap-bento-card relative overflow-hidden rounded-2xl border border-[#577F9C]/25 bg-white/5 p-6 backdrop-blur-md md:p-7 ${extraClass} ${className}`}
    >
      <div className="relative z-10 flex h-full flex-col">{children}</div>
    </div>
  );
}

/**
 * Interactive 60/20/20 escrow split and 48-hour video-edit SLA Bento section.
 */
export default function EscrowSlaBento() {
  const reducedMotion = useReducedMotion() ?? false;
  const sectionRef = useRef<HTMLElement>(null);
  const [activeSplitId, setActiveSplitId] =
    useState<(typeof ESCROW_SPLITS)[number]["id"]>("creator");
  const [activeStageIdx, setActiveStageIdx] = useState(0);

  const activeSplit =
    ESCROW_SPLITS.find((s) => s.id === activeSplitId) ?? ESCROW_SPLITS[0];

  useGSAP(
    () => {
      if (reducedMotion) return;

      gsap.from(".gsap-bento-heading", {
        y: 36,
        opacity: 0,
        duration: 0.75,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".gsap-bento-heading",
          start: "top 80%",
          toggleActions: "play none none reverse",
        },
      });

      gsap.from(".gsap-bento-card:not(.gsap-sla-callout)", {
        y: 40,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        stagger: 0.1,
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".gsap-bento-grid",
          start: "top 80%",
          toggleActions: "play none none reverse",
        },
      });

      gsap.from(".gsap-sla-callout", {
        y: 44,
        opacity: 0,
        duration: 0.85,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".gsap-sla-callout",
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
      id="escrow-sla"
      className="fw-bento-section relative px-4 py-16 md:px-10 md:py-24"
      aria-labelledby="escrow-sla-heading"
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -left-20 top-12 h-[380px] w-[380px] rounded-full bg-[#7973D3]/16 blur-[120px]" />
        <div className="absolute -right-20 bottom-10 h-[360px] w-[360px] rounded-full bg-[#F2C8F7]/15 blur-[125px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1200px]">
        <div className="gsap-bento-heading mb-12 text-center md:mb-16">
          <span className="fw-eyebrow" style={{ color: "#8CC6C5" }}>
            Escrow &amp; Delivery Engine
          </span>
          <h2
            id="escrow-sla-heading"
            className="fw-section-title"
            style={{
              fontFamily: "var(--home-serif)",
              fontStyle: "italic",
              fontWeight: 300,
              color: "#F9EBD8",
            }}
          >
            Built for trust, paced for 48 hours
          </h2>
          <p
            className="mx-auto mt-4 max-w-[58ch] text-base md:text-lg"
            style={{ color: "rgba(249, 235, 216, 0.72)" }}
          >
            Every managed campaign runs on transparent 60 / 20 / 20 milestone
            escrow and a guaranteed 48-hour edit turnaround.
          </p>
        </div>

        <div className="gsap-bento-grid grid grid-cols-1 gap-5 lg:grid-cols-12">
          <BentoCard
            className="lg:col-span-7"
            glowColor="140 198 197"
            reducedMotion={reducedMotion}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#577F9C]/25 bg-[#577F9C]/15"
                  style={{ color: "#8CC6C5" }}
                >
                  <ShieldCheck className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <div>
                  <h3
                    className="text-xl font-medium tracking-wide"
                    style={{ fontFamily: "var(--home-serif)", color: "#F9EBD8" }}
                  >
                    60 / 20 / 20 Escrow Split
                  </h3>
                  <p
                    className="text-xs uppercase tracking-[0.18em]"
                    style={{ color: "rgba(249, 235, 216, 0.62)", margin: 0 }}
                  >
                    Sample brief: ₹{SAMPLE_DEAL_INR.toLocaleString("en-IN")}
                  </p>
                </div>
              </div>
              <span
                className="rounded-full border border-[#F2C8F7]/30 px-3 py-1 text-xs font-semibold tracking-wide"
                style={{
                  backgroundColor: "rgba(242, 200, 247, 0.14)",
                  color: "#F2C8F7",
                }}
              >
                {activeSplit.tag}
              </span>
            </div>

            <div
              className="mt-7 flex h-4 w-full overflow-hidden rounded-full border border-[#577F9C]/25 bg-[#131A24]/75 p-0.5"
              role="group"
              aria-label="Escrow split proportions"
            >
              {ESCROW_SPLITS.map((split) => {
                const isSelected = split.id === activeSplitId;
                return (
                  <motion.button
                    key={split.id}
                    type="button"
                    aria-label={`${split.label}: ${split.percent}%`}
                    aria-pressed={isSelected}
                    onClick={() => setActiveSplitId(split.id)}
                    onMouseEnter={() => setActiveSplitId(split.id)}
                    initial={reducedMotion ? false : { width: "0%" }}
                    whileInView={{ width: `${split.percent}%` }}
                    viewport={VIEWPORT_ONCE}
                    transition={{ duration: 0.75, ease: REVEAL_EASE }}
                    className="h-full first:rounded-l-full last:rounded-r-full transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F9EBD8]/60"
                    style={{
                      backgroundColor: split.color,
                      opacity: isSelected ? 1 : 0.45,
                      cursor: "pointer",
                    }}
                  />
                );
              })}
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {ESCROW_SPLITS.map((split) => {
                const isSelected = split.id === activeSplitId;
                return (
                  <button
                    key={split.id}
                    type="button"
                    onClick={() => setActiveSplitId(split.id)}
                    onMouseEnter={() => setActiveSplitId(split.id)}
                    className="rounded-xl border px-4 py-3.5 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8CC6C5]"
                    style={{
                      borderColor: isSelected
                        ? `${split.color}99`
                        : "rgba(87, 127, 156, 0.25)",
                      backgroundColor: isSelected
                        ? "rgba(255, 255, 255, 0.08)"
                        : "rgba(255, 255, 255, 0.02)",
                    }}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span
                        className="text-2xl font-light"
                        style={{
                          fontFamily: "var(--home-serif)",
                          color: split.color,
                        }}
                      >
                        {split.percent}%
                      </span>
                      <span
                        className="text-xs font-medium"
                        style={{ color: "rgba(249, 235, 216, 0.75)" }}
                      >
                        ₹{split.amount.toLocaleString("en-IN")}
                      </span>
                    </div>
                    <p
                      className="mt-1 text-sm font-medium"
                      style={{ color: "#F9EBD8", margin: 0 }}
                    >
                      {split.label}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 rounded-xl border border-[#577F9C]/25 bg-[#131A24]/65 px-4 py-3.5">
              <p
                className="text-sm leading-relaxed"
                style={{ color: "rgba(249, 235, 216, 0.85)", margin: 0 }}
              >
                <span
                  className="mr-2 font-semibold"
                  style={{ color: activeSplit.color }}
                >
                  {activeSplit.label}:
                </span>
                {activeSplit.trigger}
              </p>
            </div>
          </BentoCard>

          <BentoCard
            className="lg:col-span-5"
            extraClass="gsap-sla-callout"
            glowColor="121 115 211"
            reducedMotion={reducedMotion}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#577F9C]/25 bg-[#7973D3]/20"
                  style={{ color: "#8CC6C5" }}
                >
                  <Clock className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <div>
                  <h3
                    className="text-xl font-medium tracking-wide"
                    style={{ fontFamily: "var(--home-serif)", color: "#F9EBD8" }}
                  >
                    48-Hour Video-Edit SLA
                  </h3>
                  <p
                    className="text-xs uppercase tracking-[0.18em]"
                    style={{ color: "rgba(249, 235, 216, 0.62)", margin: 0 }}
                  >
                    Click or hover each checkpoint
                  </p>
                </div>
              </div>
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
                style={{ backgroundColor: "#7973D3", color: "#F9EBD8" }}
              >
                <span
                  className="h-2 w-2 animate-pulse rounded-full bg-[#8CC6C5]"
                  aria-hidden="true"
                />
                Live SLA
              </span>
            </div>

            <ol className="mt-6 space-y-2.5">
              {SLA_STAGES.map(({ hour, title, detail, Icon }, idx) => {
                const isActive = idx === activeStageIdx;
                return (
                  <li key={hour}>
                    <button
                      type="button"
                      onClick={() => setActiveStageIdx(idx)}
                      onMouseEnter={() => setActiveStageIdx(idx)}
                      className="flex w-full items-start gap-3.5 rounded-xl border px-3.5 py-2.5 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8CC6C5]"
                      style={{
                        borderColor: isActive
                          ? "rgba(140, 198, 197, 0.6)"
                          : "rgba(87, 127, 156, 0.25)",
                        backgroundColor: isActive
                          ? "rgba(121, 115, 211, 0.18)"
                          : "rgba(255, 255, 255, 0.03)",
                      }}
                    >
                      <span
                        className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#577F9C]/25 bg-[#131A24]/60"
                        style={{ color: isActive ? "#8CC6C5" : "#577F9C" }}
                      >
                        <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center justify-between gap-2">
                          <span
                            className="text-sm font-medium"
                            style={{ color: "#F9EBD8" }}
                          >
                            {title}
                          </span>
                          <span
                            className="font-mono text-xs"
                            style={{ color: isActive ? "#8CC6C5" : "rgba(249, 235, 216, 0.58)" }}
                          >
                            {hour}
                          </span>
                        </span>
                        <span
                          className="mt-0.5 block text-xs leading-snug"
                          style={{ color: "rgba(249, 235, 216, 0.7)" }}
                        >
                          {detail}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </BentoCard>

          <BentoCard
            className="lg:col-span-4"
            glowColor="121 115 211"
            reducedMotion={reducedMotion}
          >
            <div className="flex items-center gap-3">
              <span
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#577F9C]/25 bg-[#577F9C]/15"
                style={{ color: "#F2C8F7" }}
              >
                <ShieldCheck className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <h3
                className="text-lg font-medium"
                style={{ fontFamily: "var(--home-serif)", color: "#F9EBD8" }}
              >
                Zero-Ghosting Protection
              </h3>
            </div>
            <p
              className="mt-3 text-sm leading-relaxed"
              style={{ color: "rgba(249, 235, 216, 0.72)", margin: "12px 0 0 0" }}
            >
              Funds lock before shoot day and release strictly on verified
              milestone sign-off — protecting creators, editors, and brands alike.
            </p>
          </BentoCard>

          <BentoCard
            className="lg:col-span-4"
            glowColor="140 198 197"
            reducedMotion={reducedMotion}
          >
            <div className="flex items-center gap-3">
              <span
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#577F9C]/25 bg-[#577F9C]/15"
                style={{ color: "#8CC6C5" }}
              >
                <FileCheck2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <h3
                className="text-lg font-medium"
                style={{ fontFamily: "var(--home-serif)", color: "#F9EBD8" }}
              >
                GST &amp; TDS Ready
              </h3>
            </div>
            <p
              className="mt-3 text-sm leading-relaxed"
              style={{ color: "rgba(249, 235, 216, 0.72)", margin: "12px 0 0 0" }}
            >
              Every payout tranche generates clean, audit-ready Indian tax
              invoices so finance teams stay compliant without manual chasing.
            </p>
          </BentoCard>

          <BentoCard
            className="lg:col-span-4"
            glowColor="242 200 247"
            reducedMotion={reducedMotion}
          >
            <div className="flex items-center gap-3">
              <span
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#577F9C]/25 bg-[#577F9C]/15"
                style={{ color: "#8CC6C5" }}
              >
                <Users className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <h3
                className="text-lg font-medium"
                style={{ fontFamily: "var(--home-serif)", color: "#F9EBD8" }}
              >
                Jump In by Role
              </h3>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {ROLE_SHORTCUTS.map((role) => (
                <Link
                  key={role.label}
                  href={role.href}
                  className="inline-flex items-center gap-1 rounded-full border border-[#577F9C]/25 bg-white/5 px-3.5 py-1.5 text-xs font-medium transition-colors hover:border-[#8CC6C5]/60 hover:bg-[#8CC6C5]/10"
                  style={{ color: role.color, textDecoration: "none" }}
                >
                  {role.label}
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                </Link>
              ))}
            </div>
          </BentoCard>
        </div>
      </div>
    </section>
  );
}
