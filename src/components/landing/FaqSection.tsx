"use client";

import { useEffect, useRef, useState } from "react";
import { Plus } from "lucide-react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

const FAQS = [
  {
    q: "How does payment protection work on InfluZWorld?",
    a: "Funds are held securely before work starts and released step-by-step as drafts, revisions, and final deliverables are approved inside your workspace.",
  },
  {
    q: "Does the 48-hour delivery SLA apply to all freelancers?",
    a: "No. The 48-hour delivery SLA applies strictly to video editors on managed edits. InfluZWorld is open to all freelance categories—design, thumbnails, writing, UGC, AI workflows, audio, motion, web dev, strategy, and more—with timelines agreed inside each brief.",
  },
  {
    q: "Is InfluZWorld a creative agency?",
    a: "No. InfluZWorld is a direct 3-sided marketplace connecting Creators, Freelancers, and Brands. You collaborate directly without agency layers between you and the talent.",
  },
  {
    q: "How do Creators, Freelancers, and Brands get started?",
    a: "Click Join now to open /auth, select your role (Creator, Freelancer, or Brand), and land straight in your dedicated workspace.",
  },
] as const;

export default function FaqSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".faq-row",
        { y: 18, opacity: 1 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          ease: "power3.out",
          stagger: 0.07,
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: ".faq-stack",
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
      id="faq"
      className="px-6 pb-24 pt-12 md:px-10 md:pb-28"
    >
      <div className="mx-auto max-w-[900px]">
        <div className="mb-12 text-center">
          <span className="inline-block rounded-full border-2 border-[#0E1117] bg-[#2EF2C9] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#0E1117] shadow-[2px_2px_0px_#082567]">
            FAQ
          </span>
          <h2 className="mt-4 text-[clamp(2.2rem,4.5vw,3.6rem)] font-bold tracking-[-0.04em] text-[var(--iw-text)]">
            Quick answers.{" "}
            <span className="font-serif font-medium italic text-[var(--iw-accent-text)]">
              No fine print.
            </span>
          </h2>
        </div>

        <div className="faq-stack space-y-4">
          {FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            const panelId = `iw-faq-${idx}`;
            return (
              <div
                key={item.q}
                className="faq-row overflow-hidden rounded-[22px] border-2 border-[var(--iw-border)] bg-[var(--iw-surface)] shadow-[4px_4px_0px_var(--iw-shadow-neutral)] transition-colors hover:border-[#082567]"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#2EF2C9]"
                >
                  <span className="text-base font-bold text-[var(--iw-text)] md:text-lg">
                    {item.q}
                  </span>
                  <span
                    className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-200 ${
                      isOpen
                        ? "rotate-45 border-[#2EF2C9] bg-[#082567] text-[#F4F7FA]"
                        : "border-[#2EF2C9] bg-[var(--iw-surface-alt)] text-[var(--iw-accent-text)]"
                    }`}
                  >
                    <Plus className="h-4 w-4" strokeWidth={2.6} aria-hidden="true" />
                  </span>
                </button>
                <div
                  id={panelId}
                  role="region"
                  className="grid transition-[grid-template-rows,opacity] duration-300 ease-out"
                  style={{
                    gridTemplateRows: isOpen ? "1fr" : "0fr",
                    opacity: isOpen ? 1 : 0,
                  }}
                >
                  <div className="overflow-hidden">
                    <p className="border-t-2 border-dashed border-[var(--iw-dashed)] px-6 pb-6 pt-4 text-sm leading-relaxed text-[var(--iw-muted)] md:text-base">
                      {item.a}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
