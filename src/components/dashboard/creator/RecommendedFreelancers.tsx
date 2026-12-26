"use client";

import { Clock, Heart, Send, Sparkles } from "lucide-react";
import {
  DEMO_FREELANCERS,
  type DemoFreelancerProfile,
} from "@/lib/demo-data";
import DragTrack from "@/components/ui/DragTrack";
import SwipeActionCard from "@/components/ui/SwipeActionCard";
import AvatarFanOut from "@/components/ui/AvatarFanOut";
import NumberOdometer from "@/components/ui/NumberOdometer";

type RecommendedFreelancersProps = {
  pinnedIds: readonly string[];
  onTogglePin: (freelancer: DemoFreelancerProfile) => void;
  onShortlist: (freelancer: DemoFreelancerProfile) => void;
  onInvite: (freelancer: DemoFreelancerProfile) => void;
  onDismiss: (freelancer: DemoFreelancerProfile) => void;
};

const FAN_BG = [
  "bg-[#FF5C35] text-[#0E1117]",
  "bg-[#082567] text-[#F4F7FA]",
  "bg-[#161B22] text-[#FF5C35]",
  "bg-[#082567] text-[#F4F7FA]",
] as const;

export default function RecommendedFreelancers({
  pinnedIds,
  onTogglePin,
  onShortlist,
  onInvite,
  onDismiss,
}: RecommendedFreelancersProps) {
  const renderCardBody = (f: DemoFreelancerProfile) => {
    const pinned = pinnedIds.includes(f.id);
    return (
      <>
        <div className="flex items-center justify-between gap-2">
          <span
            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 font-mono text-xs font-bold ${
              f.isSla48h
                ? "border-[#0E1117] bg-[#FF5C35] text-[#0E1117]"
                : "border-[var(--iw-border)] bg-[#082567] text-[#F4F7FA]"
            }`}
          >
            {f.initials}
          </span>

          <div className="flex items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.06em] ${
                f.isSla48h
                  ? "border-[#0E1117] bg-[#FF5C35] text-[#0E1117]"
                  : "border-[var(--iw-border)] bg-[var(--iw-surface-alt)] text-[var(--iw-muted)]"
              }`}
            >
              {f.isSla48h && (
                <Clock className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" />
              )}
              <NumberOdometer value={f.turnaround} />
            </span>

            <button
              type="button"
              onClick={() => onTogglePin(f)}
              aria-label={
                pinned ? `Remove ${f.name} from My Squad` : `Pin ${f.name} to My Squad`
              }
              aria-pressed={pinned}
              className={`inline-flex h-7 w-7 items-center justify-center rounded-full border transition-all ${
                pinned
                  ? "border-[#0E1117] bg-[#FF5C35] text-[#0E1117]"
                  : "border-[var(--iw-border)] bg-[var(--iw-surface-alt)] text-[var(--iw-muted)] hover:border-[#082567] hover:text-[var(--iw-text)]"
              }`}
            >
              <Heart
                className="h-3.5 w-3.5"
                fill={pinned ? "currentColor" : "none"}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        <h3 className="mt-3.5 text-base font-bold text-[var(--iw-text)]">
          {f.name}
        </h3>
        <p className="mt-0.5 text-xs font-semibold text-[var(--role-accent-text)]">
          {f.role}
        </p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {f.skills.map((skill) => (
            <span
              key={skill}
              className="rounded-full border border-[var(--iw-border)] bg-[var(--iw-surface-alt)] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--iw-text)]"
            >
              {skill}
            </span>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 text-xs">
          <span className="text-[var(--iw-muted)]">From</span>
          <span className="font-mono font-bold text-[var(--iw-text)]">
            ₹<NumberOdometer value={f.startingRateInr.toLocaleString("en-IN")} />
          </span>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <button
            type="button"
            onClick={() => onShortlist(f)}
            className="flex-1 rounded-full border-2 border-[var(--iw-border)] bg-[var(--iw-surface-alt)] py-1.5 text-xs font-bold text-[var(--iw-text)] transition-colors hover:border-[#082567] hover:text-[var(--role-accent-text)]"
          >
            Shortlist
          </button>
          <button
            type="button"
            onClick={() => onInvite(f)}
            className="inline-flex flex-1 items-center justify-center gap-1 rounded-full border-2 border-[#0E1117] bg-[#082567] py-1.5 text-xs font-bold text-[#F4F7FA] transition-colors hover:bg-[#0D348C]"
          >
            <Send className="h-3 w-3" aria-hidden="true" />
            Invite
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
            Recommended Freelancers{" "}
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--iw-muted)]">
              · Demo Data
            </span>
          </h2>
        </div>

        <AvatarFanOut
          caption="4 sample specialists"
          items={DEMO_FREELANCERS.map((f, idx) => ({
            id: f.id,
            initials: f.initials,
            label: f.name,
            bgClass: FAN_BG[idx % FAN_BG.length],
          }))}
        />
      </div>

      {/* Mobile: Swipe action cards */}
      <div className="grid grid-cols-1 gap-4 md:hidden">
        {DEMO_FREELANCERS.map((f) => (
          <SwipeActionCard
            key={f.id}
            onShortlist={() => onShortlist(f)}
            onSave={() => onTogglePin(f)}
            onDismiss={() => onDismiss(f)}
          >
            {renderCardBody(f)}
          </SwipeActionCard>
        ))}
      </div>

      {/* Desktop/Tablet: Horizontal draggable track */}
      <div className="hidden md:block">
        <DragTrack label="Drag left to browse demo freelancers">
          {DEMO_FREELANCERS.map((f) => (
            <article
              key={f.id}
              className={`flex w-[285px] shrink-0 flex-col rounded-[24px] border-2 bg-[var(--iw-surface)] p-5 ${
                f.isSla48h
                  ? "border-[#082567] shadow-[4px_4px_0px_#FF5C35] dark:border-[#FF5C35] dark:shadow-[4px_4px_0px_#082567]"
                  : "border-[var(--iw-border)] shadow-[4px_4px_0px_var(--iw-shadow-neutral)] hover:border-[#082567]"
              }`}
            >
              {renderCardBody(f)}
            </article>
          ))}
        </DragTrack>
      </div>
    </section>
  );
}
