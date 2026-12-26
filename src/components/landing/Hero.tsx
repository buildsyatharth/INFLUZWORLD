"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Briefcase,
  Clock,
  ShieldCheck,
  Sparkles,
  Video,
} from "lucide-react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import TextDecode from "@/components/ui/TextDecode";
import NumberOdometer from "@/components/ui/NumberOdometer";

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".hero-reveal",
        { y: 20, opacity: 1 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          ease: "power3.out",
          stagger: 0.07,
          clearProps: "transform,opacity",
        }
      );

      gsap.fromTo(
        ".hero-node",
        { scale: 0.95, opacity: 1 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.6,
          ease: "back.out(1.4)",
          stagger: 0.08,
          delay: 0.1,
          clearProps: "transform,opacity",
        }
      );
    }, el);

    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    const timerId = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 250);
    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) ScrollTrigger.refresh();
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative px-6 pb-20 pt-14 md:px-10 md:pb-28 md:pt-20"
    >
      <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-12">
        {/* Left editorial column */}
        <div className="lg:col-span-6">
          <span className="hero-reveal inline-flex items-center gap-2 rounded-full border-2 border-[#2EF2C9] bg-[var(--iw-surface)] px-4 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[var(--iw-accent-text)] shadow-[3px_3px_0px_#082567]">
            3-Sided Direct Marketplace
          </span>

          <h1 className="hero-reveal mt-7 text-[clamp(3.1rem,7.2vw,6rem)] font-bold leading-[0.94] tracking-[-0.045em] text-[var(--iw-text)]">
            <TextDecode text="Zero agencies." durationMs={760} />
            <br />
            <span className="font-serif font-medium italic tracking-[-0.02em] text-[var(--iw-accent-text)]">
              <TextDecode text="Pure momentum." durationMs={860} />
            </span>
          </h1>

          <p className="hero-reveal mt-6 max-w-[50ch] text-base leading-relaxed text-[var(--iw-muted)] md:text-lg">
            Where <strong className="text-[var(--iw-text)]">creators</strong>,{" "}
            <strong className="text-[var(--iw-text)]">freelancers</strong>, and{" "}
            <strong className="text-[var(--iw-text)]">brands</strong> collaborate
            directly—backed by protected escrow and a 48-hour delivery SLA
            strictly for video editors.
          </p>

          <div className="hero-reveal mt-8 flex flex-wrap items-center gap-4">
            <Link
              href="/auth"
              className="inline-flex h-13 items-center gap-2.5 rounded-full border-2 border-[#2EF2C9] bg-[#082567] px-8 text-base font-bold text-[#F4F7FA] shadow-[4px_4px_0px_#2EF2C9] transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[#0D348C] hover:shadow-[6px_6px_0px_#2EF2C9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2EF2C9]"
            >
              Join now
              <ArrowUpRight className="h-5 w-5" strokeWidth={2.4} aria-hidden="true" />
            </Link>

            <div className="flex items-center gap-4 rounded-full border-2 border-[var(--iw-border)] bg-[var(--iw-surface)] px-5 py-2.5 shadow-[3px_3px_0px_var(--iw-shadow-neutral)]">
              <div>
                <p className="font-mono text-base font-bold leading-none text-[var(--iw-text)]">
                  <NumberOdometer value="48h" />
                </p>
                <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--iw-muted)]">
                  Video SLA
                </p>
              </div>
              <span className="h-6 w-px bg-[var(--iw-border)]" aria-hidden="true" />
              <div>
                <p className="font-mono text-base font-bold leading-none text-[var(--iw-accent-text)]">
                  Direct
                </p>
                <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--iw-muted)]">
                  Escrow
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right column: 3-Side Connection Cluster */}
        <div className="lg:col-span-6">
          <div className="relative mx-auto flex min-h-[380px] max-w-[520px] flex-col justify-between gap-5 rounded-[32px] border-2 border-[var(--iw-border)] bg-[var(--iw-surface)] p-6 shadow-[6px_6px_0px_#082567] sm:p-8">
            <svg
              className="pointer-events-none absolute inset-0 h-full w-full"
              viewBox="0 0 520 400"
              fill="none"
              aria-hidden="true"
            >
              <line
                x1="260"
                y1="95"
                x2="130"
                y2="275"
                stroke="#2EF2C9"
                strokeWidth="2"
                strokeDasharray="6 6"
                strokeOpacity="0.45"
              />
              <line
                x1="260"
                y1="95"
                x2="390"
                y2="275"
                stroke="#2EF2C9"
                strokeWidth="2"
                strokeDasharray="6 6"
                strokeOpacity="0.45"
              />
              <line
                x1="130"
                y1="275"
                x2="390"
                y2="275"
                stroke="#082567"
                strokeWidth="2"
                strokeDasharray="6 6"
                strokeOpacity="0.55"
              />
            </svg>

            <div className="absolute -top-4 left-4 z-20 inline-flex -rotate-3 items-center gap-1.5 rounded-full border-2 border-[#0E1117] bg-[#2EF2C9] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.09em] text-[#0E1117] shadow-[4px_4px_0px_#082567]">
              <Clock className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
              48H VIDEO EDIT SLA
            </div>

            <div className="absolute -bottom-4 right-4 z-20 inline-flex rotate-2 items-center gap-1.5 rounded-full border-2 border-[var(--iw-border)] bg-[#082567] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.09em] text-[#F4F7FA] shadow-[4px_4px_0px_#2EF2C9]">
              <ShieldCheck className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
              PROTECTED ESCROW
            </div>

            <div className="hero-node group relative z-10 mx-auto mt-4 w-full max-w-[235px] rounded-[24px] border-2 border-[#082567] bg-[var(--iw-surface-alt)] p-4 shadow-[4px_4px_0px_#082567]">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 shrink-0 -rotate-6 items-center justify-center rounded-xl border-2 border-[var(--iw-border)] bg-[#082567] text-[#F4F7FA] shadow-[3px_3px_0px_#2EF2C9] transition-transform duration-200 group-hover:rotate-0">
                  <Briefcase className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-bold text-[var(--iw-text)]">Brand</p>
                  <p className="text-xs font-medium text-[var(--iw-muted)]">Posts funded brief</p>
                </div>
              </div>
            </div>

            <div className="relative z-10 mx-auto rounded-full border-2 border-[var(--iw-border)] bg-[var(--iw-surface-alt)] px-4 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--iw-accent-text)]">
              Direct · Zero Middleman
            </div>

            <div className="relative z-10 mb-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="hero-node group rounded-[24px] border-2 border-[var(--iw-border)] bg-[var(--iw-surface-alt)] p-4 shadow-[4px_4px_0px_var(--iw-shadow-neutral)]">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 -rotate-6 items-center justify-center rounded-xl border-2 border-[#2EF2C9] bg-[var(--iw-surface)] text-[var(--iw-accent-text)] shadow-[3px_3px_0px_#082567] transition-transform duration-200 group-hover:rotate-0">
                    <Video className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[var(--iw-text)]">Creator</p>
                    <p className="text-xs font-medium text-[var(--iw-muted)]">Uploads raw &amp; publishes</p>
                  </div>
                </div>
              </div>

              <div className="hero-node group rounded-[24px] border-2 border-[#2EF2C9] bg-[var(--iw-surface-alt)] p-4 shadow-[4px_4px_0px_#2EF2C9]">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 rotate-6 items-center justify-center rounded-xl border-2 border-[#0E1117] bg-[#2EF2C9] text-[#0E1117] shadow-[3px_3px_0px_#082567] transition-transform duration-200 group-hover:rotate-0">
                    <Sparkles className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[var(--iw-text)]">Freelancer</p>
                    <p className="text-xs font-medium text-[var(--iw-muted)]">Edits, designs, writes</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
