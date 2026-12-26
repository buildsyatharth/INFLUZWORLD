"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, ShieldCheck, Wallet } from "lucide-react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

const BRAND_POINTS = [
  "Hire directly with zero agency retainers or markups",
  "Escrow holds funds safely until milestone approval",
  "48-hour SLA on video edits across vetted editors",
] as const;

const FREELANCER_POINTS = [
  "Open to video editors, designers, writers & every craft",
  "Clear briefs with guaranteed 60 / 20 / 20 payouts",
  "Get paid on time without chasing client invoices",
] as const;

const METRICS = [
  {
    target: 48,
    suffix: "h",
    display: "48h",
    label: "Video-editor delivery SLA",
    bg: "#FFD6E8",
  },
  {
    target: null,
    suffix: "",
    display: "60/20/20",
    label: "Milestone escrow protection",
    bg: "#B8F2E6",
  },
  {
    target: 0,
    suffix: "%",
    display: "0%",
    label: "Agency retainers",
    bg: "#C2E7FF",
  },
] as const;

export default function DualPath() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".split-card",
        { y: 26, opacity: 1 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          ease: "power3.out",
          stagger: 0.12,
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: ".split-grid",
            start: "top 95%",
            once: true,
          },
        }
      );

      gsap.fromTo(
        ".metric-card",
        { y: 22, opacity: 1 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          ease: "power3.out",
          stagger: 0.1,
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: ".metric-grid",
            start: "top 95%",
            once: true,
          },
        }
      );

      el.querySelectorAll<HTMLElement>("[data-metric-target]").forEach((node) => {
        const target = Number(node.dataset.metricTarget);
        const suffix = node.dataset.suffix ?? "";
        const obj = { val: target === 0 ? 15 : 0 };
        gsap.to(obj, {
          val: target,
          duration: 1.2,
          ease: "power2.out",
          scrollTrigger: {
            trigger: node,
            start: "top 95%",
            once: true,
          },
          onUpdate: () => {
            node.textContent = `${Math.round(obj.val)}${suffix}`;
          },
        });
      });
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
      id="escrow"
      className="px-6 py-24 md:px-10 md:py-28"
    >
      <div className="mx-auto max-w-[1240px]">
        <div className="split-grid grid grid-cols-1 gap-7 lg:grid-cols-2">
          {/* Creators & Brands light card */}
          <article className="split-card group flex flex-col rounded-[28px] border-2 border-[#111111] bg-white p-8 shadow-[6px_6px_0px_#111111] md:p-10">
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex h-13 w-13 -rotate-6 items-center justify-center rounded-2xl border-2 border-[#111111] bg-[#B8F2E6] text-[#111111] shadow-[4px_4px_0px_#111111] transition-transform duration-200 group-hover:rotate-0">
                <ShieldCheck className="h-6 w-6" strokeWidth={2.2} aria-hidden="true" />
              </span>
              <span className="rounded-full border-2 border-[#111111] bg-[#FAF5E9] px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.1em] text-[#111111]">
                Escrow First
              </span>
            </div>

            <h2 className="mt-7 text-3xl font-bold tracking-[-0.03em] text-[#111111] md:text-4xl">
              Creators &amp; Brands
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#111111]/75 md:text-base">
              A direct workspace to commission talent, review cuts, and release
              escrow only when deliverables match your brief.
            </p>

            <ul className="mt-7 space-y-3.5">
              {BRAND_POINTS.map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm font-medium text-[#111111]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#5E35F2]" strokeWidth={2.3} aria-hidden="true" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="mt-auto pt-9">
              <Link
                href="/auth?role=brand"
                className="inline-flex h-12 items-center gap-2 rounded-full border-2 border-[#111111] bg-[#5E35F2] px-7 text-sm font-bold text-[#FAF5E9] shadow-[4px_4px_0px_#111111] transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_#111111]"
              >
                Hire talent
                <ArrowUpRight className="h-4 w-4" strokeWidth={2.4} aria-hidden="true" />
              </Link>
            </div>
          </article>

          {/* Freelancers dark card with indigo shadow */}
          <article className="split-card group flex flex-col rounded-[28px] border-2 border-[#111111] bg-[#111111] p-8 text-[#FAF5E9] shadow-[6px_6px_0px_#5E35F2] md:p-10">
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex h-13 w-13 -rotate-6 items-center justify-center rounded-2xl border-2 border-[#111111] bg-[#FFF1A8] text-[#111111] shadow-[4px_4px_0px_#5E35F2] transition-transform duration-200 group-hover:rotate-0">
                <Wallet className="h-6 w-6" strokeWidth={2.2} aria-hidden="true" />
              </span>
              <span className="rounded-full border-2 border-[#FAF5E9]/25 bg-[#5E35F2] px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.1em] text-[#FAF5E9]">
                60 / 20 / 20 Payouts
              </span>
            </div>

            <h2 className="mt-7 text-3xl font-bold tracking-[-0.03em] text-[#FAF5E9] md:text-4xl">
              Freelancers
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#FAF5E9]/75 md:text-base">
              Keep your own craft and schedule while picking up funded briefs
              with milestone-protected payouts.
            </p>

            <ul className="mt-7 space-y-3.5">
              {FREELANCER_POINTS.map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm font-medium text-[#FAF5E9]/90">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#B8F2E6]" strokeWidth={2.3} aria-hidden="true" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="mt-auto pt-9">
              <Link
                href="/auth?role=freelancer"
                className="inline-flex h-12 items-center gap-2 rounded-full border-2 border-[#FAF5E9] bg-[#FFF1A8] px-7 text-sm font-bold text-[#111111] shadow-[4px_4px_0px_#5E35F2] transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_#5E35F2]"
              >
                Join as freelancer
                <ArrowUpRight className="h-4 w-4" strokeWidth={2.4} aria-hidden="true" />
              </Link>
            </div>
          </article>
        </div>

        {/* 3 Animated metric cards */}
        <div className="metric-grid mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {METRICS.map((m) => (
            <div
              key={m.label}
              style={{ backgroundColor: m.bg }}
              className="metric-card rounded-[28px] border-2 border-[#111111] p-7 shadow-[4px_4px_0px_#111111]"
            >
              <span
                {...(m.target !== null
                  ? { "data-metric-target": m.target, "data-suffix": m.suffix }
                  : {})}
                className="block text-5xl font-bold tracking-[-0.04em] text-[#111111] md:text-6xl"
              >
                {m.display}
              </span>
              <span className="mt-2 block text-sm font-semibold text-[#111111]/80">
                {m.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
