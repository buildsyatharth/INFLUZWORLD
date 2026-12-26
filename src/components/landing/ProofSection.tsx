"use client";

import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

const COUNTERS = [
  { value: 48, suffix: "h", label: "Video-edit SLA turnaround" },
  { value: 60, suffix: "%", label: "Creator escrow payout share" },
  { value: 20, suffix: "%", label: "Editor & production share" },
  { value: 4, suffix: "", label: "Core freelance tracks" },
] as const;

const SHOWCASE_CASES = [
  {
    index: "01 / 03",
    category: "Video Editing · 48h SLA",
    title: "Managed short-form reels pipeline",
    summary:
      "Raw creator clips move from upload to rough cut, timestamped feedback, and final master within 48 hours.",
    accent: "#8CC6C5",
  },
  {
    index: "02 / 03",
    category: "Escrow Architecture",
    title: "60 / 20 / 20 milestone protection",
    summary:
      "Campaign budgets lock in escrow upfront and release cleanly across creator, editor, and platform milestones.",
    accent: "#7973D3",
  },
  {
    index: "03 / 03",
    category: "Multi-Category Workspace",
    title: "One brief, every specialist",
    summary:
      "Pair video editors with thumbnail designers, scriptwriters, and creators without switching tools or contracts.",
    accent: "#F2C8F7",
  },
] as const;

export default function ProofSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const counterEls = el.querySelectorAll<HTMLElement>("[data-counter]");
      counterEls.forEach((node) => {
        const target = Number(node.dataset.counter ?? 0);
        const suffix = node.dataset.suffix ?? "";
        const state = { val: 0 };

        gsap.to(state, {
          val: target,
          duration: 1.4,
          ease: "power2.out",
          scrollTrigger: {
            trigger: node,
            start: "top 95%",
            once: true,
          },
          onUpdate: () => {
            node.textContent = `${Math.round(state.val)}${suffix}`;
          },
        });
      });

      gsap.fromTo(
        ".proof-card",
        { y: 26, opacity: 1 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          ease: "power3.out",
          stagger: 0.1,
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: ".proof-grid",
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
      id="proof"
      className="border-y border-[#577F9C]/20 bg-[#131A24] px-6 py-24 md:px-10 md:py-28"
    >
      <div className="mx-auto max-w-[1280px]">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#8CC6C5]">
              03 / Proof &amp; Mechanics
            </p>
            <h2 className="mt-3 font-serif text-[clamp(2.2rem,4.6vw,4rem)] font-light leading-[1.04] tracking-[-0.02em] text-[#F9EBD8]">
              Clear numbers.{" "}
              <span className="italic text-[#F2C8F7]">Zero guesswork.</span>
            </h2>
          </div>
          <p className="max-w-[36ch] text-sm text-[#F9EBD8]/70 md:text-base">
            Built-in delivery guarantees and split logic designed for repeatable
            creator collaborations.
          </p>
        </div>

        {/* ScrollTrigger animated counters */}
        <div className="mt-12 grid grid-cols-2 gap-6 border-y border-[#577F9C]/25 py-10 lg:grid-cols-4">
          {COUNTERS.map((item) => (
            <div key={item.label}>
              <span
                data-counter={item.value}
                data-suffix={item.suffix}
                className="block font-serif text-[clamp(2.6rem,5vw,4.2rem)] font-light leading-none text-[#F9EBD8]"
              >
                {item.value}
                {item.suffix}
              </span>
              <span className="mt-2 block text-xs uppercase tracking-[0.14em] text-[#8CC6C5]">
                {item.label}
              </span>
            </div>
          ))}
        </div>

        {/* 3 showcase cards (01 / 03 style) */}
        <div className="proof-grid mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {SHOWCASE_CASES.map((item) => (
            <article
              key={item.index}
              className="proof-card flex min-h-[260px] flex-col justify-between rounded-2xl border border-[#577F9C]/25 bg-white/[0.04] p-7 backdrop-blur-sm transition-colors duration-300 hover:border-[#8CC6C5]/45"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="font-mono text-xs font-semibold tracking-[0.2em]"
                    style={{ color: item.accent }}
                  >
                    {item.index}
                  </span>
                  <span className="text-[11px] uppercase tracking-[0.14em] text-[#F9EBD8]/55">
                    {item.category}
                  </span>
                </div>
                <h3 className="mt-6 font-serif text-2xl font-light text-[#F9EBD8] md:text-[1.7rem]">
                  {item.title}
                </h3>
              </div>

              <p className="mt-6 border-t border-[#577F9C]/20 pt-5 text-sm leading-relaxed text-[#F9EBD8]/72">
                {item.summary}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
