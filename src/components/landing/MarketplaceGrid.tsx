"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowUpRight, Briefcase, Sparkles, Video } from "lucide-react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import CarouselDepth from "@/components/ui/CarouselDepth";
import { useToast } from "@/components/ui/ToastStack";

const SIDES = [
  {
    num: "01",
    badge: "Creators",
    title: "Creators",
    copy: "Connect straight with brands and vetted editors. Keep full creative ownership while escrow protects every deal.",
    points: ["Direct brand partnerships", "48h SLA on video edits", "Milestone payouts"],
    variant: "dark",
    href: "/auth?role=creator",
    Icon: Video,
  },
  {
    num: "02",
    badge: "Freelancers",
    title: "Freelancers",
    copy: "Open to every craft—not just editors. Pick up funded briefs and get paid through protected milestone escrow.",
    points: ["All freelance categories", "Zero client chasing", "Protected payouts"],
    variant: "mint",
    href: "/auth?role=freelancer",
    Icon: Sparkles,
  },
  {
    num: "03",
    badge: "Brands",
    title: "Brands",
    copy: "Post briefs once, hire creators and freelance specialists directly, and approve every milestone inside one workspace.",
    points: ["No agency retainers", "Structured reviews", "GST/TDS ready"],
    variant: "blue",
    href: "/auth?role=brand",
    Icon: Briefcase,
  },
] as const;

const SIDE_STYLES = {
  dark: {
    card: "border-[#2EF2C9] bg-[#161B22] text-[#F4F7FA] shadow-[4px_4px_0px_#2EF2C9] hover:shadow-[7px_7px_0px_#2EF2C9]",
    num: "text-[#2EF2C9]",
    badge: "border-[#0E1117] bg-[#2EF2C9] text-[#0E1117]",
    icon: "border-[#2EF2C9] bg-[#0E1117] text-[#2EF2C9] shadow-[4px_4px_0px_#082567]",
    copy: "text-[#9CA3AF]",
    pill: "border-[#2D3748] bg-[#0E1117] text-[#F4F7FA]",
    arrow:
      "border-[#2EF2C9] bg-[#0E1117] text-[#2EF2C9] shadow-[3px_3px_0px_#082567] hover:bg-[#2EF2C9] hover:text-[#0E1117]",
  },
  mint: {
    card: "border-[#0E1117] bg-[#2EF2C9] text-[#0E1117] shadow-[4px_4px_0px_#082567] hover:shadow-[7px_7px_0px_#082567]",
    num: "text-[#0E1117]/75",
    badge: "border-[#0E1117] bg-[#0E1117] text-[#2EF2C9]",
    icon: "border-[#0E1117] bg-[#0E1117] text-[#2EF2C9] shadow-[4px_4px_0px_#082567]",
    copy: "text-[#0E1117]/80",
    pill: "border-[#0E1117] bg-[#0E1117]/10 text-[#0E1117]",
    arrow:
      "border-[#0E1117] bg-[#0E1117] text-[#2EF2C9] shadow-[3px_3px_0px_#082567] hover:bg-[#082567] hover:text-[#F4F7FA]",
  },
  blue: {
    card: "border-[#2D3748] bg-[#082567] text-[#F4F7FA] shadow-[4px_4px_0px_#2EF2C9] hover:shadow-[7px_7px_0px_#2EF2C9]",
    num: "text-[#F4F7FA]/85",
    badge: "border-[#0E1117] bg-[#2EF2C9] text-[#0E1117]",
    icon: "border-[#2EF2C9] bg-[#0E1117] text-[#F4F7FA] shadow-[4px_4px_0px_#2EF2C9]",
    copy: "text-[#F4F7FA]/85",
    pill: "border-[#F4F7FA]/30 bg-[#0E1117]/25 text-[#F4F7FA]",
    arrow:
      "border-[#0E1117] bg-[#2EF2C9] text-[#0E1117] shadow-[3px_3px_0px_#0E1117] hover:bg-[#F4F7FA]",
  },
} as const;

const ALL_CATEGORIES = [
  "Video Editing (48h SLA)",
  "Design",
  "Thumbnails",
  "Writing",
  "UGC",
  "AI Workflows",
  "Audio",
  "Motion",
  "Web Dev",
  "Strategy",
] as const;

export default function MarketplaceGrid() {
  const sectionRef = useRef<HTMLElement>(null);
  const { pushToast } = useToast();

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".mkt-card",
        { y: 24, opacity: 1 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          ease: "power3.out",
          stagger: 0.1,
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: el,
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

  const renderCard = (side: (typeof SIDES)[number]) => {
    const { num, badge, title, copy, points, variant, href, Icon } = side;
    const s = SIDE_STYLES[variant];
    return (
      <article
        key={num}
        className={`mkt-card group flex min-h-[340px] flex-col rounded-[28px] border-2 p-7 transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-1 ${s.card}`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className={`font-mono text-xs font-bold tracking-[0.16em] ${s.num}`}>
            {num}
          </span>
          <span
            className={`rounded-full border-2 px-3 py-0.5 text-[11px] font-bold uppercase tracking-[0.08em] ${s.badge}`}
          >
            {badge}
          </span>
        </div>

        <div className="mt-6">
          <span
            className={`inline-flex h-14 w-14 -rotate-6 items-center justify-center rounded-2xl border-2 transition-transform duration-200 group-hover:rotate-0 ${s.icon}`}
          >
            <Icon className="h-6 w-6" strokeWidth={2.2} aria-hidden="true" />
          </span>
        </div>

        <h3 className="mt-6 text-2xl font-bold tracking-[-0.025em]">{title}</h3>
        <p className={`mt-2.5 text-sm leading-relaxed ${s.copy}`}>{copy}</p>

        <div className="mt-5 flex flex-wrap gap-2">
          {points.map((pt) => (
            <span
              key={pt}
              className={`rounded-full border-2 px-3 py-0.5 text-[11px] font-semibold ${s.pill}`}
            >
              {pt}
            </span>
          ))}
        </div>

        <div className="mt-auto flex justify-end pt-7">
          <Link
            href={href}
            aria-label={`Join as ${title}`}
            onClick={() =>
              pushToast({
                title: `Opening ${title} signup`,
                description: "Direct role routing preserved.",
                variant: "info",
                durationMs: 2200,
              })
            }
            className={`inline-flex h-11 w-11 items-center justify-center rounded-full border-2 transition-all duration-150 ${s.arrow}`}
          >
            <ArrowUpRight className="h-5 w-5" strokeWidth={2.4} aria-hidden="true" />
          </Link>
        </div>
      </article>
    );
  };

  return (
    <section
      ref={sectionRef}
      id="marketplace"
      className="px-6 py-24 md:px-10 md:py-28"
    >
      <div className="mx-auto max-w-[1240px]">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="inline-block rounded-full border-2 border-[#0E1117] bg-[#2EF2C9] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#0E1117] shadow-[2px_2px_0px_#082567]">
              Marketplace
            </span>
            <h2 className="mt-4 text-[clamp(2.2rem,4.6vw,3.9rem)] font-bold leading-[1.02] tracking-[-0.04em] text-[var(--iw-text)]">
              Three sides.{" "}
              <span className="font-serif font-medium italic text-[var(--iw-accent-text)]">
                Every category.
              </span>
            </h2>
          </div>
          <p className="max-w-[40ch] text-sm leading-relaxed text-[var(--iw-muted)] md:text-base">
            Built for direct collaboration across every creative skill. The
            48-hour delivery SLA applies strictly to video editors.
          </p>
        </div>

        {/* 3D Perspective Depth Carousel (mobile/tablet) */}
        <div className="mt-10 lg:hidden">
          <CarouselDepth
            initialIndex={1}
            slides={SIDES.map((side) => ({
              id: side.num,
              content: renderCard(side),
            }))}
          />
        </div>

        {/* Crisp 3-column grid (desktop) */}
        <div className="mkt-grid mt-12 hidden grid-cols-3 gap-6 lg:grid">
          {SIDES.map((side) => renderCard(side))}
        </div>

        {/* All freelance categories strip */}
        <div className="mt-10 rounded-[24px] border-2 border-[var(--iw-border)] bg-[var(--iw-surface)] p-6 shadow-[4px_4px_0px_var(--iw-shadow-neutral)]">
          <p className="mb-4 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--iw-accent-text)]">
            Open to all freelance categories
          </p>
          <div className="flex flex-wrap gap-2.5">
            {ALL_CATEGORIES.map((cat) => (
              <span
                key={cat}
                className={
                  cat.includes("48h SLA")
                    ? "rounded-full border-2 border-[#0E1117] bg-[#2EF2C9] px-4 py-1.5 text-xs font-bold text-[#0E1117]"
                    : "rounded-full border-2 border-[var(--iw-border)] bg-[var(--iw-surface-alt)] px-4 py-1.5 text-xs font-semibold text-[var(--iw-text)]"
                }
              >
                {cat}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
