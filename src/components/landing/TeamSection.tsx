"use client";

import { useEffect, useRef } from "react";
import { getFounders } from "@/lib/data";
import { gsap, ScrollTrigger } from "@/lib/gsap";

const CARD_ACCENTS = [
  "border-[#2D3748] bg-[#082567] text-[#F4F7FA] shadow-[4px_4px_0px_#2EF2C9]",
  "border-[#0E1117] bg-[#2EF2C9] text-[#0E1117] shadow-[4px_4px_0px_#082567]",
  "border-[#2EF2C9] bg-[#0E1117] text-[#2EF2C9] shadow-[4px_4px_0px_#082567]",
  "border-[#082567] bg-[#0E1117] text-[#F4F7FA] shadow-[4px_4px_0px_#2EF2C9]",
] as const;

export default function TeamSection() {
  const founders = getFounders();
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".team-card",
        { y: 24, opacity: 1 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          ease: "power3.out",
          stagger: 0.08,
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: ".team-grid",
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
      id="team"
      className="px-6 py-20 md:px-10 md:py-24"
    >
      <div className="mx-auto max-w-[1240px]">
        <div className="team-grid grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {founders.map((founder, idx) => {
            const accentClass = CARD_ACCENTS[idx % CARD_ACCENTS.length];
            return (
              <article
                key={founder.id}
                className="team-card group flex flex-col rounded-[28px] border-2 border-[var(--iw-border)] bg-[var(--iw-surface)] p-6 shadow-[4px_4px_0px_var(--iw-shadow-neutral)] transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-1 hover:border-[#082567] hover:shadow-[6px_6px_0px_#2EF2C9]"
              >
                <span
                  className={`inline-flex h-13 w-13 shrink-0 -rotate-6 items-center justify-center rounded-2xl border-2 font-serif text-lg font-bold italic transition-transform duration-200 group-hover:rotate-0 ${accentClass}`}
                >
                  {founder.initials}
                </span>

                <h3 className="mt-6 text-lg font-bold tracking-[-0.02em] text-[var(--iw-text)]">
                  {founder.name}
                </h3>
                <p className="mt-1 font-serif text-sm font-medium italic text-[var(--iw-accent-text)]">
                  {founder.role}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
