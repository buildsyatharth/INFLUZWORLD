"use client";

import { useEffect, useRef } from "react";
import { Clock, Sparkles, Video } from "lucide-react";
import { DEMO_CREATORS, DEMO_FREELANCERS } from "@/lib/demo-data";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import DragTrack from "@/components/ui/DragTrack";
import AvatarFanOut from "@/components/ui/AvatarFanOut";
import SwipeActionCard from "@/components/ui/SwipeActionCard";
import NumberOdometer from "@/components/ui/NumberOdometer";
import { useToast } from "@/components/ui/ToastStack";

const FAN_TALENT = [
  { id: "t1", initials: "RV", label: "Rohan Verma (Demo Creator)", bgClass: "bg-[#082567] text-[#F4F7FA]" },
  { id: "t2", initials: "SN", label: "Siddharth Nair (48h Video Editor)", bgClass: "bg-[#2EF2C9] text-[#0E1117]" },
  { id: "t3", initials: "AS", label: "Ananya Sharma (Demo Creator)", bgClass: "bg-[#161B22] text-[#2EF2C9]" },
  { id: "t4", initials: "PD", label: "Priya Deshmukh (Designer)", bgClass: "bg-[#082567] text-[#F4F7FA]" },
  { id: "t5", initials: "KM", label: "Kabir Mehta (Demo Creator)", bgClass: "bg-[#2EF2C9] text-[#0E1117]" },
] as const;

export default function DemoProfilesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { pushToast } = useToast();

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".demo-card",
        { y: 20, opacity: 1 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          ease: "power3.out",
          stagger: 0.05,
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

  return (
    <section
      ref={sectionRef}
      id="sample-profiles"
      className="px-6 py-20 md:px-10 md:py-24"
    >
      <div className="mx-auto max-w-[1240px]">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#2EF2C9] bg-[var(--iw-surface)] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--iw-accent-text)] shadow-[2px_2px_0px_#082567]">
              Sample Profiles · Demo Data
            </span>
            <h2 className="mt-4 text-[clamp(2rem,4.2vw,3.4rem)] font-bold leading-[1.04] tracking-[-0.04em] text-[var(--iw-text)]">
              A live preview of{" "}
              <span className="font-serif font-medium italic text-[var(--iw-accent-text)]">
                Indian talent.
              </span>
            </h2>
          </div>

          <div className="flex flex-col items-start gap-3 md:items-end">
            <AvatarFanOut items={FAN_TALENT} caption="Hover to fan sample talent" />
            <p className="max-w-[38ch] text-xs leading-relaxed text-[var(--iw-muted)] md:text-right">
              Illustrative demo profiles. Swipe brief cards left/right or drag
              the freelancer track horizontally.
            </p>
          </div>
        </div>

        {/* Creators row: Swipe Action Cards */}
        <div className="mt-10">
          <div className="mb-4 flex items-center gap-2">
            <Video className="h-4 w-4 text-[var(--iw-accent-text)]" strokeWidth={2.2} aria-hidden="true" />
            <h3 className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[var(--iw-text)]">
              Creators (Demo · Swipe Actions)
            </h3>
          </div>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {DEMO_CREATORS.map((creator) => (
              <SwipeActionCard
                key={creator.id}
                onShortlist={() =>
                  pushToast({
                    title: `Shortlisted ${creator.name}`,
                    description: `${creator.handle} added to demo shortlist.`,
                    variant: "success",
                  })
                }
                onSave={() =>
                  pushToast({
                    title: `Saved ${creator.handle}`,
                    description: "Sample creator brief bookmarked.",
                    variant: "mint",
                  })
                }
                onDismiss={() =>
                  pushToast({
                    title: `Dismissed ${creator.name}`,
                    description: "Demo card skipped.",
                    variant: "info",
                  })
                }
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-[#2EF2C9] bg-[var(--iw-surface-alt)] font-mono text-xs font-bold text-[var(--iw-accent-text)]">
                      {creator.initials}
                    </span>
                    <div>
                      <p className="text-base font-bold text-[var(--iw-text)]">
                        {creator.name}
                      </p>
                      <p className="font-mono text-xs text-[var(--iw-muted)]">
                        {creator.handle}
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full border border-[var(--iw-border)] bg-[var(--iw-surface-alt)] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--iw-muted)]">
                    Demo
                  </span>
                </div>
                <p className="mt-4 text-sm font-semibold text-[var(--iw-accent-text)]">
                  {creator.niche}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--iw-muted)]">
                  {creator.need}
                </p>
              </SwipeActionCard>
            ))}
          </div>
        </div>

        {/* Freelancers row: Horizontal Draggable Track */}
        <div className="mt-12">
          <div className="mb-3 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[var(--iw-accent-text)]" strokeWidth={2.2} aria-hidden="true" />
            <h3 className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[var(--iw-text)]">
              Freelancers (Demo · Draggable Strip)
            </h3>
          </div>
          <DragTrack label="Drag left to browse sample freelancers">
            {DEMO_FREELANCERS.map((freelancer) => (
              <article
                key={freelancer.id}
                className={`demo-card flex w-[290px] shrink-0 flex-col rounded-[24px] border-2 bg-[var(--iw-surface)] p-5 transition-colors sm:w-[310px] ${
                  freelancer.isSla48h
                    ? "border-[#2EF2C9] shadow-[4px_4px_0px_#082567]"
                    : "border-[var(--iw-border)] shadow-[4px_4px_0px_var(--iw-shadow-neutral)] hover:border-[#082567]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 font-mono text-xs font-bold ${
                      freelancer.isSla48h
                        ? "border-[#0E1117] bg-[#2EF2C9] text-[#0E1117]"
                        : "border-[var(--iw-border)] bg-[#082567] text-[#F4F7FA]"
                    }`}
                  >
                    {freelancer.initials}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.06em] ${
                      freelancer.isSla48h
                        ? "border-[#0E1117] bg-[#2EF2C9] text-[#0E1117]"
                        : "border-[var(--iw-border)] bg-[var(--iw-surface-alt)] text-[var(--iw-muted)]"
                    }`}
                  >
                    {freelancer.isSla48h && (
                      <Clock className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" />
                    )}
                    <NumberOdometer value={freelancer.turnaround} />
                  </span>
                </div>

                <h4 className="mt-4 text-base font-bold text-[var(--iw-text)]">
                  {freelancer.name}
                </h4>
                <p className="mt-0.5 text-xs font-semibold text-[var(--iw-accent-text)]">
                  {freelancer.role}
                </p>
                <p className="mt-2 font-mono text-[11px] text-[var(--iw-muted)]">
                  {freelancer.tools}
                </p>
                <span className="mt-auto pt-3 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--iw-muted)] opacity-75">
                  Sample Profile
                </span>
              </article>
            ))}
          </DragTrack>
        </div>
      </div>
    </section>
  );
}
