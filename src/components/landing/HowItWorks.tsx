"use client";

import { useEffect, useRef } from "react";
import { Clock, FileCheck2, MessageSquareText, Receipt } from "lucide-react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import NumberOdometer from "@/components/ui/NumberOdometer";
import CheckmarkDraw from "@/components/ui/CheckmarkDraw";

const ESCROW_STEPS = [
  {
    pct: "01",
    step: "Milestone 01",
    title: "First draft",
    copy: "Funds lock safely before work starts and release smoothly once the initial draft lands per brief.",
    pillClass: "border-[var(--iw-border)] bg-[#082567] text-[#F4F7FA] shadow-[3px_3px_0px_#2EF2C9]",
    Icon: FileCheck2,
  },
  {
    pct: "02",
    step: "Milestone 02",
    title: "Revisions",
    copy: "Clean timestamped review loops keep edits focused and aligned until requested adjustments are completed.",
    pillClass: "border-[#2EF2C9] bg-[var(--iw-surface-alt)] text-[var(--iw-text)] shadow-[3px_3px_0px_#082567]",
    Icon: MessageSquareText,
  },
  {
    pct: "03",
    step: "Milestone 03",
    title: "Final sign-off",
    copy: "Final payout unlocks directly upon approval and delivery of final files inside one clean workspace.",
    pillClass: "border-[#0E1117] bg-[#2EF2C9] text-[#0E1117] shadow-[3px_3px_0px_#082567]",
    Icon: Receipt,
  },
] as const;

export default function HowItWorks() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".hiw-card",
        { y: 24, opacity: 1 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          ease: "power3.out",
          stagger: 0.1,
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: ".hiw-grid",
            start: "top 95%",
            once: true,
          },
        }
      );
    }, el);

    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="how-it-works"
      className="px-6 py-24 md:px-10 md:py-28"
    >
      <div className="mx-auto max-w-[1240px]">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="inline-block rounded-full border-2 border-[#2EF2C9] bg-[var(--iw-surface)] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--iw-accent-text)] shadow-[2px_2px_0px_#082567]">
              How It Works
            </span>
            <h2 className="mt-4 text-[clamp(2.2rem,4.6vw,3.9rem)] font-bold leading-[1.02] tracking-[-0.04em] text-[var(--iw-text)]">
              Protected{" "}
              <span className="font-serif font-medium italic text-[var(--iw-accent-text)]">
                milestone escrow.
              </span>
            </h2>
          </div>

          <div className="inline-flex items-center gap-2 self-start rounded-full border-2 border-[#0E1117] bg-[#2EF2C9] px-4 py-2 text-xs font-bold text-[#0E1117] shadow-[3px_3px_0px_#082567] md:self-auto">
            <Clock className="h-4 w-4 shrink-0" strokeWidth={2.4} aria-hidden="true" />
            48h delivery SLA applies strictly to video editors
          </div>
        </div>

        <div className="hiw-grid mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {ESCROW_STEPS.map(({ pct, step, title, copy, pillClass, Icon }, idx) => (
            <article
              key={step}
              className="hiw-card group flex flex-col rounded-[28px] border-2 border-[var(--iw-border)] bg-[var(--iw-surface)] p-7 shadow-[4px_4px_0px_var(--iw-shadow-neutral)] transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-1 hover:border-[#2EF2C9] hover:shadow-[6px_6px_0px_#082567]"
            >
              <div className="flex items-center justify-between gap-3">
                <span
                  className={`inline-flex h-12 items-center rounded-full border-2 px-4 font-mono text-xl font-bold ${pillClass}`}
                >
                  <NumberOdometer value={pct} />
                </span>
                <span className="inline-flex h-12 w-12 -rotate-6 items-center justify-center rounded-2xl border-2 border-[var(--iw-border)] bg-[var(--iw-surface-alt)] text-[var(--iw-accent-text)] shadow-[3px_3px_0px_#082567] transition-transform duration-200 group-hover:rotate-0">
                  <Icon className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
                </span>
              </div>

              <p className="mt-7 flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--iw-accent-text)]">
                <CheckmarkDraw className="h-3.5 w-3.5" strokeWidth={2.8} delay={idx * 0.1} />
                {step}
              </p>
              <h3 className="mt-1 text-2xl font-bold tracking-[-0.025em] text-[var(--iw-text)]">
                {title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[var(--iw-muted)]">
                {copy}
              </p>
            </article>
          ))}
        </div>

        {/* Clean escrow protection banner */}
        <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-[24px] border-2 border-[#082567] bg-[var(--iw-surface)] p-6 shadow-[4px_4px_0px_#2EF2C9] sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#2EF2C9] text-[#0E1117]">
              <CheckmarkDraw className="h-4 w-4" strokeWidth={3} />
            </span>
            <div>
              <p className="text-sm font-bold text-[var(--iw-text)]">
                Protected Milestone Payouts
              </p>
              <p className="mt-0.5 text-sm text-[var(--iw-muted)]">
                Every collaboration moves through clear draft, revision, and
                final sign-off stages so payouts stay secure for everyone.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
