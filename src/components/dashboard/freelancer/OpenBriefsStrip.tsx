"use client";

import { Bookmark, Clock, Send, Sparkles } from "lucide-react";
import {
  DEMO_OPEN_BRIEFS,
  DEMO_PLATFORM_FEE_RATE,
  type DemoOpenBrief,
} from "@/lib/demo-data";
import DragTrack from "@/components/ui/DragTrack";
import SwipeActionCard from "@/components/ui/SwipeActionCard";
import AvatarFanOut from "@/components/ui/AvatarFanOut";
import NumberOdometer from "@/components/ui/NumberOdometer";

type OpenBriefsStripProps = {
  onApply: (brief: DemoOpenBrief) => void;
  onSave: (brief: DemoOpenBrief) => void;
  onDismiss: (brief: DemoOpenBrief) => void;
};

const FAN_BG = [
  "bg-[#082567] text-[#F4F7FA]",
  "bg-[#8B5CF6] text-white",
  "bg-[#161B22] text-[#8B5CF6]",
  "bg-[#082567] text-[#F4F7FA]",
] as const;

export default function OpenBriefsStrip({
  onApply,
  onSave,
  onDismiss,
}: OpenBriefsStripProps) {
  const renderCardBody = (brief: DemoOpenBrief) => {
    const fee = Math.round(brief.budgetInr * DEMO_PLATFORM_FEE_RATE);
    const net = brief.budgetInr - fee;

    return (
      <>
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full border border-[var(--iw-border)] bg-[var(--iw-surface-alt)] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--iw-text)]">
            {brief.category}
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.06em] ${
              brief.isSla48h
                ? "border-[#0E1117] bg-[#8B5CF6] text-white"
                : "border-[var(--iw-border)] bg-[var(--iw-surface-alt)] text-[var(--iw-muted)]"
            }`}
          >
            {brief.isSla48h && (
              <Clock className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" />
            )}
            <NumberOdometer value={brief.turnaround} />
          </span>
        </div>

        <h3 className="mt-3.5 text-base font-bold leading-snug text-[var(--iw-text)]">
          {brief.title}
        </h3>
        <p className="mt-1 text-xs font-semibold text-[var(--role-accent-text)]">
          {brief.clientName} · Demo Client
        </p>
        <p className="mt-2 text-xs leading-relaxed text-[var(--iw-muted)]">
          {brief.summary}
        </p>

        <div className="mt-4 rounded-xl border border-[var(--iw-border)] bg-[var(--iw-surface-alt)] p-3 text-xs">
          <div className="flex items-center justify-between text-[var(--iw-muted)]">
            <span>Gross Budget</span>
            <span className="font-mono font-semibold text-[var(--iw-text)]">
              ₹<NumberOdometer value={brief.budgetInr.toLocaleString("en-IN")} />
            </span>
          </div>
          <div className="mt-1 flex items-center justify-between font-bold text-[var(--iw-text)]">
            <span>Net after 10% demo fee</span>
            <span className="font-mono text-[var(--role-accent-text)]">
              ₹<NumberOdometer value={net.toLocaleString("en-IN")} />
            </span>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <button
            type="button"
            onClick={() => onSave(brief)}
            className="inline-flex flex-1 items-center justify-center gap-1 rounded-full border-2 border-[var(--iw-border)] bg-[var(--iw-surface-alt)] py-1.5 text-xs font-bold text-[var(--iw-text)] transition-colors hover:border-[#8B5CF6] hover:text-[var(--role-accent-text)]"
          >
            <Bookmark className="h-3 w-3" aria-hidden="true" />
            Save Brief
          </button>
          <button
            type="button"
            onClick={() => onApply(brief)}
            className="inline-flex flex-1 items-center justify-center gap-1 rounded-full border-2 border-[#8B5CF6] bg-[#082567] py-1.5 text-xs font-bold text-[#F4F7FA] transition-colors hover:bg-[#0D348C]"
          >
            <Send className="h-3 w-3" aria-hidden="true" />
            Apply Now
          </button>
        </div>
      </>
    );
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[var(--role-accent-text)]" strokeWidth={2.4} aria-hidden="true" />
          <h2 className="text-xl font-bold tracking-[-0.02em] text-[var(--iw-text)]">
            Open Briefs Marketplace{" "}
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--iw-muted)]">
              · All Categories · Demo
            </span>
          </h2>
        </div>

        <AvatarFanOut
          caption="Active demo clients"
          items={DEMO_OPEN_BRIEFS.map((b, idx) => ({
            id: b.id,
            initials: b.clientInitials,
            label: b.clientName,
            bgClass: FAN_BG[idx % FAN_BG.length],
          }))}
        />
      </div>

      {/* Mobile: Swipe action cards */}
      <div className="grid grid-cols-1 gap-4 md:hidden">
        {DEMO_OPEN_BRIEFS.map((b) => (
          <SwipeActionCard
            key={b.id}
            onShortlist={() => onApply(b)}
            onSave={() => onSave(b)}
            onDismiss={() => onDismiss(b)}
          >
            {renderCardBody(b)}
          </SwipeActionCard>
        ))}
      </div>

      {/* Desktop/Tablet: Horizontal draggable track */}
      <div className="hidden md:block">
        <DragTrack label="Drag left to browse open briefs across all categories">
          {DEMO_OPEN_BRIEFS.map((b) => (
            <article
              key={b.id}
              className={`flex w-[300px] shrink-0 flex-col rounded-[24px] border-2 bg-[var(--iw-surface)] p-5 ${
                b.isSla48h
                  ? "border-[#8B5CF6] shadow-[4px_4px_0px_#082567]"
                  : "border-[var(--iw-border)] shadow-[4px_4px_0px_var(--iw-shadow-neutral)] hover:border-[#082567]"
              }`}
            >
              {renderCardBody(b)}
            </article>
          ))}
        </DragTrack>
      </div>
    </section>
  );
}
