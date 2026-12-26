"use client";

import { useEffect, useRef, useState } from "react";
import { Quote } from "lucide-react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

const REVIEWS = [
  {
    id: 1,
    num: "01",
    quote:
      "Having the raw footage turn into a graded cut inside 48 hours changed how consistently we publish every week.",
    author: "Ananya Verma",
    role: "Content Creator · Lifestyle & Beauty",
  },
  {
    id: 2,
    num: "02",
    quote:
      "60/20/20 escrow means we never chase approvals or worry about late payouts. Every milestone is clear before we open Premiere.",
    author: "Rohan Kulkarni",
    role: "Lead Video Editor · Short-Form & Reels",
  },
  {
    id: 3,
    num: "03",
    quote:
      "We run creator briefs, thumbnails, and final edits under one workspace—and finance gets clean GST/TDS invoices automatically.",
    author: "Meera Nair",
    role: "Brand Partnerships · D2C Skincare",
  },
  {
    id: 4,
    num: "04",
    quote:
      "Timestamped review loops killed the endless WhatsApp threads. Our designers, writers, and editors stay completely aligned.",
    author: "Kabir Malhotra",
    role: "Creative Strategist · Consumer Tech",
  },
] as const;

export default function Testimonials() {
  const [active, setActive] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const quoteRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".testi-shell",
        { y: 24, opacity: 1 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: ".testi-shell",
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

  useEffect(() => {
    const q = quoteRef.current;
    if (!q) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo(
      q,
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.4, ease: "power2.out", clearProps: "transform" }
    );
  }, [active]);

  const current = REVIEWS[active] ?? REVIEWS[0];

  return (
    <section
      ref={sectionRef}
      id="testimonials"
      className="bg-[#131A24] px-6 py-24 md:px-10 md:py-28"
    >
      <div className="mx-auto max-w-[1080px]">
        <div className="testi-shell rounded-3xl border border-[#577F9C]/25 bg-white/[0.04] p-8 backdrop-blur-md md:p-12">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#577F9C]/25 pb-6">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#8CC6C5]">
                04 / Voices
              </p>
              <h2 className="mt-2 font-serif text-3xl font-light text-[#F9EBD8] md:text-4xl">
                Trusted across the <span className="italic text-[#F2C8F7]">workflow.</span>
              </h2>
            </div>

            <div role="tablist" aria-label="Testimonials" className="flex items-center gap-2">
              {REVIEWS.map((review, idx) => {
                const selected = idx === active;
                return (
                  <button
                    key={review.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-label={`Review ${review.id}`}
                    onClick={() => setActive(idx)}
                    className={`h-10 w-10 rounded-full border font-mono text-xs font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8CC6C5] ${
                      selected
                        ? "border-[#7973D3] bg-[#7973D3] text-[#F9EBD8] shadow-[0_0_20px_rgba(121,115,211,0.45)]"
                        : "border-[#577F9C]/30 bg-white/[0.03] text-[#F9EBD8]/70 hover:border-[#8CC6C5]/60 hover:text-[#8CC6C5]"
                    }`}
                  >
                    {review.id}
                  </button>
                );
              })}
            </div>
          </div>

          <div ref={quoteRef} className="mt-9 min-h-[190px]">
            <Quote className="h-7 w-7 text-[#7973D3]" strokeWidth={1.5} aria-hidden="true" />
            <blockquote className="mt-4 font-serif text-[clamp(1.5rem,3vw,2.4rem)] font-light italic leading-[1.3] text-[#F9EBD8]">
              &ldquo;{current.quote}&rdquo;
            </blockquote>
            <div className="mt-7 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-[#F9EBD8]">{current.author}</p>
                <p className="text-xs text-[#8CC6C5]">{current.role}</p>
              </div>
              <span className="font-mono text-xs tracking-[0.2em] text-[#577F9C]">
                {current.num} / 04
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
