"use client";

import { useEffect, useRef } from "react";
import { X, Zap } from "lucide-react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import CheckmarkDraw from "@/components/ui/CheckmarkDraw";

const OLD_WAY = [
  "Hidden agency retainers & account-manager markups on every budget",
  "Endless DMs, scattered feedback threads, and missed deadlines",
  "Freelancers chasing unpaid drafts or getting ghosted after delivery",
  "Slow back-and-forth stalling creator upload schedules",
] as const;

const INFLUZWORLD_WAY = [
  "Clear, upfront project pricing—zero hidden agency retainers",
  "Milestone-protected escrow payouts for every collaboration",
  "Guaranteed 48-hour delivery SLA strictly on managed video edits",
  "Structured feedback loops that keep launches moving on time",
] as const;

export default function TheMath() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".math-head",
        { y: 20, opacity: 1 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: ".math-head",
            start: "top 95%",
            once: true,
          },
        }
      );

      gsap.fromTo(
        ".math-card",
        { y: 24, opacity: 1 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          ease: "power3.out",
          stagger: 0.12,
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: ".math-grid",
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
      id="the-math"
      className="scroll-mt-20 px-6 py-24 md:px-10 md:py-28"
    >
      <span id="math" className="block scroll-mt-24" aria-hidden="true" />
      <div className="mx-auto max-w-[1240px]">
        <div className="math-head flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="inline-block rounded-full border-2 border-[#082567] bg-[var(--iw-surface)] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--iw-text)] shadow-[2px_2px_0px_#082567]">
              The Math
            </span>
            <h2 className="mt-4 text-[clamp(2.2rem,4.6vw,3.9rem)] font-bold leading-[1.02] tracking-[-0.04em] text-[var(--iw-text)]">
              More stays in the work.{" "}
              <span className="font-serif font-medium italic text-[var(--iw-accent-text)]">
                Less goes to friction.
              </span>
            </h2>
          </div>
          <p className="max-w-[40ch] text-sm leading-relaxed text-[var(--iw-muted)] md:text-base">
            Direct collaboration between creators, freelancers, and brands—no
            bloated agency retainers or scattered handoffs.
          </p>
        </div>

        <div className="math-grid mt-12 grid grid-cols-1 gap-7 lg:grid-cols-2">
          {/* Left: The Old Way */}
          <article className="math-card flex flex-col rounded-[28px] border-2 border-[var(--iw-border)] bg-[var(--iw-surface)] p-8 shadow-[4px_4px_0px_var(--iw-shadow-neutral)] md:p-10">
            <div className="flex items-center justify-between gap-3">
              <span className="rounded-full border-2 border-[var(--iw-border)] bg-[var(--iw-surface-alt)] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--iw-muted)]">
                The Old Way
              </span>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[var(--iw-border)] bg-[var(--iw-surface-alt)] text-[var(--iw-muted)]">
                <X className="h-5 w-5" strokeWidth={2.5} aria-hidden="true" />
              </span>
            </div>

            <h3 className="mt-6 text-2xl font-bold tracking-[-0.025em] text-[var(--iw-text)] opacity-85 md:text-3xl">
              Agencies &amp; scattered DMs
            </h3>

            <ul className="mt-7 space-y-4">
              {OLD_WAY.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-sm leading-relaxed text-[var(--iw-muted)] md:text-base"
                >
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-[var(--iw-border)] text-[var(--iw-muted)]">
                    <X className="h-3 w-3" strokeWidth={2.8} aria-hidden="true" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </article>

          {/* Right: The InfluZWorld Way */}
          <article className="math-card group relative flex flex-col rounded-[28px] border-2 border-[#2EF2C9] bg-[var(--iw-surface)] p-8 shadow-[5px_5px_0px_#082567] md:p-10">
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex -rotate-2 items-center gap-1.5 rounded-full border-2 border-[#0E1117] bg-[#2EF2C9] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#0E1117] shadow-[3px_3px_0px_#082567] transition-transform duration-200 group-hover:rotate-0">
                Direct Platform
              </span>
              <span className="inline-flex h-11 w-11 -rotate-6 items-center justify-center rounded-xl border-2 border-[#2EF2C9] bg-[#082567] text-[#F4F7FA] shadow-[3px_3px_0px_#2EF2C9] transition-transform duration-200 group-hover:rotate-0">
                <Zap className="h-5 w-5" strokeWidth={2.3} aria-hidden="true" />
              </span>
            </div>

            <h3 className="mt-6 text-2xl font-bold tracking-[-0.025em] text-[var(--iw-text)] md:text-3xl">
              The InfluZWorld Way
            </h3>

            <ul className="mt-7 space-y-4">
              {INFLUZWORLD_WAY.map((item, idx) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-sm font-medium leading-relaxed text-[var(--iw-text)] md:text-base"
                >
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-[#0E1117] bg-[#2EF2C9] text-[#0E1117]">
                    <CheckmarkDraw className="h-3 w-3" strokeWidth={3} delay={idx * 0.08} />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </div>
    </section>
  );
}
