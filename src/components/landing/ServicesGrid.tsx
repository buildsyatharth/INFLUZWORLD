"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowUpRight, Film, Layers, Palette, PenTool } from "lucide-react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

const CATEGORIES = [
  {
    num: "01",
    badge: "48h SLA",
    title: "Video editing",
    copy: "Reels, Shorts, YouTube cuts, pacing, captions, and sound—delivered in 48 hours by vetted editors.",
    pills: ["Reels", "YouTube", "Color Grade"],
    cardBg: "#FFD6E8",
    dark: false,
    arrowBg: "#FAF5E9",
    href: "/auth?role=brand",
    Icon: Film,
  },
  {
    num: "02",
    badge: "Direct hire",
    title: "Design & thumbnails",
    copy: "High-CTR thumbnails, carousels, brand kits, and clean campaign visuals built to convert.",
    pills: ["Thumbnails", "Brand Kits", "Social"],
    cardBg: "#B8F2E6",
    dark: false,
    arrowBg: "#FAF5E9",
    href: "/auth?role=brand",
    Icon: Palette,
  },
  {
    num: "03",
    badge: "Direct hire",
    title: "Scripts & writing",
    copy: "Sharp video hooks, ad scripts, creator briefs, and launch copy tailored to your exact voice.",
    pills: ["Ad Hooks", "Scripts", "Copy"],
    cardBg: "#C2E7FF",
    dark: false,
    arrowBg: "#FAF5E9",
    href: "/auth?role=brand",
    Icon: PenTool,
  },
  {
    num: "04",
    badge: "Open platform",
    title: "Every category",
    copy: "Motion, audio, UGC, strategy, web & more. Hire any freelance specialist under the same escrow flow.",
    pills: ["Motion", "Audio", "Strategy"],
    cardBg: "#5E35F2",
    dark: true,
    arrowBg: "#FFF1A8",
    href: "/auth?tab=signup",
    Icon: Layers,
  },
] as const;

export default function ServicesGrid() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".cat-head",
        { y: 22, opacity: 1 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: ".cat-head",
            start: "top 95%",
            once: true,
          },
        }
      );

      gsap.fromTo(
        ".cat-card",
        { y: 26, opacity: 1 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          ease: "power3.out",
          stagger: 0.08,
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: ".cat-grid",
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
      id="categories"
      className="px-6 py-24 md:px-10 md:py-28"
    >
      <div className="mx-auto max-w-[1240px]">
        <div className="cat-head flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="inline-block rounded-full border-2 border-[#111111] bg-[#FFF1A8] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#111111] shadow-[2px_2px_0px_#111111]">
              Categories
            </span>
            <h2 className="mt-4 text-[clamp(2.2rem,4.8vw,3.9rem)] font-bold leading-[1.02] tracking-[-0.04em] text-[#111111]">
              Find your specialist.{" "}
              <span className="font-serif font-medium italic text-[#5E35F2]">
                Skip the agency.
              </span>
            </h2>
          </div>
          <p className="max-w-[38ch] text-sm leading-relaxed text-[#111111]/70 md:text-base">
            Every freelance discipline is welcome on InfluZWorld. The 48-hour
            delivery SLA applies exclusively to video editing.
          </p>
        </div>

        <div className="cat-grid mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map(
            ({ num, badge, title, copy, pills, cardBg, dark, arrowBg, href, Icon }) => (
              <article
                key={num}
                style={{ backgroundColor: cardBg }}
                className="cat-card group flex min-h-[360px] flex-col rounded-[28px] border-2 border-[#111111] p-6 shadow-[4px_4px_0px_#111111] transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-1 hover:shadow-[7px_7px_0px_#111111]"
              >
                {/* Index + Badge */}
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-mono text-xs font-bold tracking-[0.16em] ${
                      dark ? "text-[#FAF5E9]/80" : "text-[#111111]/70"
                    }`}
                  >
                    {num}
                  </span>
                  <span
                    className={`rounded-full border-2 border-[#111111] px-3 py-0.5 text-[11px] font-bold uppercase tracking-[0.08em] ${
                      num === "01"
                        ? "bg-[#111111] text-[#FAF5E9]"
                        : "bg-[#FAF5E9] text-[#111111]"
                    }`}
                  >
                    {badge}
                  </span>
                </div>

                {/* Tilted sticker icon */}
                <div className="mt-6">
                  <span className="inline-flex h-14 w-14 -rotate-6 items-center justify-center rounded-2xl border-2 border-[#111111] bg-[#FAF5E9] text-[#111111] shadow-[4px_4px_0px_#111111] transition-transform duration-200 group-hover:rotate-0">
                    <Icon className="h-6 w-6" strokeWidth={2.2} aria-hidden="true" />
                  </span>
                </div>

                {/* Title & short copy */}
                <h3
                  className={`mt-6 text-2xl font-bold leading-tight tracking-[-0.025em] ${
                    dark ? "text-[#FAF5E9]" : "text-[#111111]"
                  }`}
                >
                  {title}
                </h3>
                <p
                  className={`mt-2.5 text-sm leading-relaxed ${
                    dark ? "text-[#FAF5E9]/85" : "text-[#111111]/75"
                  }`}
                >
                  {copy}
                </p>

                {/* Pill tags */}
                <div className="mt-5 flex flex-wrap gap-2">
                  {pills.map((pill) => (
                    <span
                      key={pill}
                      className={`rounded-full border-2 border-[#111111] px-2.5 py-0.5 text-[11px] font-semibold ${
                        dark
                          ? "bg-[#FAF5E9]/15 text-[#FAF5E9]"
                          : "bg-[#FAF5E9]/85 text-[#111111]"
                      }`}
                    >
                      {pill}
                    </span>
                  ))}
                </div>

                {/* Circular arrow CTA */}
                <div className="mt-auto flex justify-end pt-7">
                  <Link
                    href={href}
                    aria-label={`Explore ${title}`}
                    style={{ backgroundColor: arrowBg }}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#111111] text-[#111111] shadow-[3px_3px_0px_#111111] transition-all duration-150 hover:translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_#111111] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]"
                  >
                    <ArrowUpRight className="h-5 w-5" strokeWidth={2.4} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            )
          )}
        </div>
      </div>
    </section>
  );
}
