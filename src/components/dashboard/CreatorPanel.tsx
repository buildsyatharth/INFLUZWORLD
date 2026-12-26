"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Briefcase,
  Clock,
  FolderKanban,
  Heart,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  UserPlus,
  X,
} from "lucide-react";
import {
  CREATOR_FILTER_PILLS,
  DEMO_CREATOR_BRIEFS,
  DEMO_FREELANCERS,
  type CreatorFilterPill,
  type DemoCreatorBrief,
  type DemoFreelancerProfile,
} from "@/lib/demo-data";
import {
  CREATOR_BRAND_OFFERS,
  CREATOR_LIVE_ASSIGNMENTS,
  CREATOR_REVIEWS,
  type BrandOfferDetail,
  type StructuredReview,
} from "@/lib/creator-dashboard-data";
import type {
  AssignmentSummary,
  CampaignSummary,
  DashboardStats,
} from "@/types/dashboard";
import NumberOdometer from "@/components/ui/NumberOdometer";
import { useToast } from "@/components/ui/ToastStack";
import LiveAssignmentsStrip from "./creator/LiveAssignmentsStrip";
import ReviewCenterSection from "./creator/ReviewCenterSection";
import BrandOfferModal from "./creator/BrandOfferModal";
import PostBriefModal from "./creator/PostBriefModal";
import DemoActionDrawer, { type DemoDrawerMode } from "./DemoActionDrawer";

function milestoneProgress(stage: 0 | 1 | 2 | 3) {
  if (stage === 0) return { pct: 0, label: "Pending" };
  if (stage === 1) return { pct: 50, label: "In Review" };
  if (stage === 2) return { pct: 80, label: "Revisions" };
  return { pct: 100, label: "Completed" };
}

/**
 * Creator Bento Command Center (Sapphire + Brand Orange #DB2777, Light + Dark mode).
 */
export default function CreatorPanel({
  name,
  campaigns,
  assignments,
  searchQuery = "",
  sectionSignal,
}: {
  name: string;
  stats: DashboardStats;
  campaigns: CampaignSummary[];
  assignments: AssignmentSummary[];
  searchQuery?: string;
  isLoading?: boolean;
  sectionSignal?: { id: string; seq: number };
}) {
  const { pushToast } = useToast();
  const [filter, setFilter] = useState<CreatorFilterPill>("All");
  const [briefs, setBriefs] = useState<DemoCreatorBrief[]>([
    ...DEMO_CREATOR_BRIEFS,
  ]);
  const [reviews, setReviews] = useState<StructuredReview[]>([
    ...CREATOR_REVIEWS,
  ]);
  const [offers, setOffers] = useState<BrandOfferDetail[]>([
    ...CREATOR_BRAND_OFFERS,
  ]);
  const [activeOffer, setActiveOffer] = useState<BrandOfferDetail | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [rehireTarget, setRehireTarget] =
    useState<DemoFreelancerProfile | null>(null);
  const [pinnedIds, setPinnedIds] = useState<string[]>([
    "demo-freelancer-siddharth",
  ]);
  const [drawer, setDrawer] = useState<DemoDrawerMode>({ kind: "closed" });
  const noteSeqRef = useRef(100);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  useEffect(() => {
    if (!sectionSignal || sectionSignal.seq === 0) return;
    if (sectionSignal.id === "briefs") {
      document.getElementById("creator-projects")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    if (sectionSignal.id === "find-freelancers") {
      document.getElementById("creator-squad")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    const rafId = window.requestAnimationFrame(() => {
      if (sectionSignal.id === "post-brief") {
        setRehireTarget(null);
        setModalOpen(true);
      } else if (sectionSignal.id === "submit-content") {
        const target = briefs.find((b) => b.category === "Video Editing") ?? briefs[0];
        if (target) {
          setDrawer({
            kind: "upload",
            title: target.title,
            isVideoEdit: target.category === "Video Editing",
          });
        }
      } else if (sectionSignal.id === "messages") {
        setDrawer({
          kind: "messages",
          peer: "Siddharth Nair",
          context: "Weekly Smartphone Review — Reel Cutdown Pack (3x)",
        });
      } else if (sectionSignal.id === "notifications") {
        setDrawer({
          kind: "notifications",
          heading: "Creator Alerts (Demo)",
          items: [
            "Siddharth Nair uploaded Draft v1 for the Smartphone Review Reel Pack.",
            "1 video editing brief is currently on the 48-hour SLA clock.",
            "VoltEdge Audio sent a direct brand deal offer (₹25,000 – ₹35,000).",
          ],
        });
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [sectionSignal, briefs]);

  const displayName = name && name !== "there" ? name : "Rohan Verma";

  const squadMembers = useMemo(
    () => DEMO_FREELANCERS.filter((f) => pinnedIds.includes(f.id)),
    [pinnedIds]
  );

  const filteredBriefs = useMemo(() => {
    return briefs.filter((b) => {
      const catMatch =
        filter === "All"
          ? true
          : filter === "Video Editing (48h SLA)"
            ? b.category === "Video Editing"
            : filter === "Scripts & UGC"
              ? b.category === "Scriptwriting" || b.category === "UGC"
              : b.category === filter;
      if (!catMatch) return false;
      if (!normalizedQuery) return true;
      return (
        b.title.toLowerCase().includes(normalizedQuery) ||
        b.freelancerName.toLowerCase().includes(normalizedQuery) ||
        b.category.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [briefs, filter, normalizedQuery]);

  const filteredTalent = useMemo(() => {
    if (!normalizedQuery) return DEMO_FREELANCERS;
    return DEMO_FREELANCERS.filter(
      (f) =>
        f.name.toLowerCase().includes(normalizedQuery) ||
        f.role.toLowerCase().includes(normalizedQuery) ||
        f.category.toLowerCase().includes(normalizedQuery)
    );
  }, [normalizedQuery]);

  const activeCampaignCount = briefs.filter((b) => b.releasedMilestones < 3).length;
  const pendingReviewCount = briefs.filter((b) => b.releasedMilestones === 1).length;
  const videoSlaCount = briefs.filter(
    (b) => b.category === "Video Editing" && b.releasedMilestones < 3
  ).length;

  const escrowLockedInr = briefs.reduce((sum, b) => {
    const remainingPct =
      b.releasedMilestones === 0
        ? 1
        : b.releasedMilestones === 1
          ? 0.4
          : b.releasedMilestones === 2
            ? 0.2
            : 0;
    return sum + Math.round(b.budgetInr * remainingPct);
  }, 0);

  const togglePin = (talent: DemoFreelancerProfile) => {
    const exists = pinnedIds.includes(talent.id);
    setPinnedIds((prev) =>
      exists ? prev.filter((id) => id !== talent.id) : [...prev, talent.id]
    );
    pushToast({
      title: exists
        ? `Removed ${talent.name} from My Squad`
        : `Pinned ${talent.name} to My Squad`,
      description: exists
        ? "Removed from quick re-hire list."
        : "Available for 1-click re-hire.",
      variant: exists ? "info" : "success",
    });
  };

  const handleReleaseMilestone = (target: DemoCreatorBrief) => {
    if (target.releasedMilestones >= 3) return;
    const nextStage = (target.releasedMilestones + 1) as 1 | 2 | 3;
    const stageLabel =
      nextStage === 1
        ? "First draft"
        : nextStage === 2
          ? "Revisions"
          : "Final sign-off";

    setBriefs((prev) =>
      prev.map((item) =>
        item.id === target.id
          ? { ...item, releasedMilestones: nextStage }
          : item
      )
    );
    pushToast({
      title: `Milestone released: ${stageLabel}`,
      description: `Demo escrow updated for "${target.title}".`,
      variant: "success",
    });
  };

  const handleAddDraftNote = (
    briefId: string,
    timestamp: string,
    note: string
  ) => {
    noteSeqRef.current += 1;
    const newNote = { id: `dn-${noteSeqRef.current}`, timestamp, note };
    setBriefs((prev) =>
      prev.map((item) =>
        item.id === briefId
          ? { ...item, draftNotes: [...(item.draftNotes ?? []), newNote] }
          : item
      )
    );
    setDrawer((prev) =>
      prev.kind === "review" && prev.briefId === briefId
        ? { ...prev, notes: [...prev.notes, newNote] }
        : prev
    );
    pushToast({
      title: `Note saved @ ${timestamp}`,
      description: note,
      variant: "success",
    });
  };

  const kpis = [
    {
      label: "Active Brand Deals",
      value: String(activeCampaignCount),
      badge: `${displayName.split(" ")[0]} · Assigned`,
      Icon: FolderKanban,
    },
    {
      label: "Total Payout",
      value: `₹${escrowLockedInr.toLocaleString("en-IN")}`,
      badge: "Earnings in progress",
      Icon: ShieldCheck,
    },
    {
      label: "Pending Reviews",
      value: String(pendingReviewCount),
      badge: pendingReviewCount > 0 ? "Action ready" : "All caught up",
      Icon: Sparkles,
    },
    {
      label: "Avg. Turnaround",
      value: "48h",
      badge: `${videoSlaCount} video edit SLA`,
      Icon: Clock,
    },
  ];

  return (
    <div id="dashboard-panel-creator" className="grid grid-cols-12 gap-5 lg:gap-6">
      {/* Top Hero Strip — Live Assignments & Progress */}
      <LiveAssignmentsStrip
        assignments={CREATOR_LIVE_ASSIGNMENTS}
        onViewAssignment={() => {
          document
            .getElementById("creator-projects")
            ?.scrollIntoView({ behavior: "smooth" });
        }}
      />

      {/* Row 1 — 4 Equal-Height KPI Cards */}
      {kpis.map((kpi, idx) => {
        const Icon = kpi.Icon;
        return (
          <motion.div
            key={kpi.label}
            initial={{ opacity: 0.92, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, delay: idx * 0.04, ease: [0.22, 1, 0.36, 1] }}
            className="col-span-12 sm:col-span-6 lg:col-span-3"
          >
            <div className="dash-card dash-card-interactive flex h-full flex-col justify-between p-5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B] dark:text-[#94A3B8]">
                  {kpi.label}
                </p>
                <Icon
                  className="h-4 w-4 text-[#082567] dark:text-[#CBD5E1]"
                  aria-hidden="true"
                />
              </div>

              <p className="mt-4 text-3xl font-black tracking-tight text-[#082567] tabular-nums dark:text-white md:text-4xl">
                <NumberOdometer value={kpi.value} />
              </p>

              <div className="mt-4 flex items-center">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--dash-accent-soft)] px-2.5 py-1 text-[11px] font-bold text-[#DB2777] tabular-nums">
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-[#DB2777]"
                    aria-hidden="true"
                  />
                  {kpi.badge}
                </span>
              </div>
            </div>
          </motion.div>
        );
      })}

      {/* Row 2 — Primary Workspace (8 cols) */}
      <section
        id="creator-projects"
        className="dash-card dash-card-interactive col-span-12 scroll-mt-24 overflow-hidden lg:col-span-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--iw-border)] px-5 py-4 dark:border-[var(--iw-border)] sm:px-6">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-[#082567] dark:text-white">
              Assigned Brand Deals &amp; Deliverables
            </h2>
            <p className="mt-0.5 text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
              Demo data · Deliver content for brand-run briefs. 48h SLA applies strictly to video editors.
            </p>
          </div>
          <span className="rounded-full border border-[var(--iw-border)] bg-[var(--iw-surface-alt)] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B] dark:border-[var(--iw-border)] dark:bg-[var(--iw-bg)] dark:text-[#94A3B8]">
            Demo Data
          </span>
        </div>

        {/* Category Filter Pills */}
        <div
          className="flex flex-wrap items-center gap-2 border-b border-[var(--iw-border)] px-5 py-3 dark:border-[var(--iw-border)] sm:px-6"
          role="tablist"
          aria-label="Filter brand deals by category"
        >
          {CREATOR_FILTER_PILLS.map((pill) => {
            const active = filter === pill;
            return (
              <button
                key={pill}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(pill)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  active
                    ? "bg-[var(--dash-accent-soft)] text-[#DB2777] ring-2 ring-[var(--accent-border)]"
                    : "bg-[var(--iw-surface-alt)] text-[#334155] hover:text-[#082567] dark:bg-[var(--iw-bg)] dark:text-[#CBD5E1] dark:hover:text-white"
                }`}
              >
                {pill === "Video Editing (48h SLA)" ? "Video Editing · 48h" : pill}
              </button>
            );
          })}
        </div>

        {/* Clean Aligned Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[660px] border-collapse">
            <thead>
              <tr className="border-b border-[var(--iw-border)] bg-[var(--iw-surface-alt)]/80 dark:border-[var(--iw-border)] dark:bg-[var(--iw-bg)]">
                <th className="px-5 py-3 text-left text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B] dark:text-[#94A3B8]">
                  Project / Talent
                </th>
                <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B] dark:text-[#94A3B8]">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B] dark:text-[#94A3B8]">
                  Progress
                </th>
                <th className="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B] dark:text-[#94A3B8]">
                  Payout
                </th>
                <th className="px-5 py-3 text-right text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B] dark:text-[#94A3B8]">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--iw-border)] dark:divide-[var(--iw-border)]">
              {filteredBriefs.map((brief) => {
                const progress = milestoneProgress(brief.releasedMilestones);
                const isVideo = brief.category === "Video Editing";

                return (
                  <tr
                    key={brief.id}
                    className="transition-colors hover:bg-[var(--iw-surface-alt)] dark:hover:bg-[#12141A]/50"
                  >
                    <td className="px-5 py-3.5 text-left align-middle">
                      <p className="text-sm font-bold text-[#082567] dark:text-white">
                        {brief.title}
                      </p>
                      <p className="mt-0.5 text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
                        {brief.freelancerName} · {brief.category}
                      </p>
                    </td>

                    <td className="px-4 py-3.5 text-left align-middle">
                      <div className="flex flex-col items-start gap-1">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--dash-accent-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[#DB2777]">
                          <span
                            className="h-1.5 w-1.5 rounded-full bg-[#DB2777]"
                            aria-hidden="true"
                          />
                          {brief.releasedMilestones === 3
                            ? "Released"
                            : brief.releasedMilestones === 1
                              ? "In Review"
                              : "Active"}
                        </span>
                        {isVideo && brief.slaCountdown && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#082567] tabular-nums dark:text-[#CBD5E1]">
                            <Clock className="h-3 w-3 text-[#DB2777]" aria-hidden="true" />
                            {brief.slaCountdown}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="px-4 py-3.5 text-left align-middle">
                      <div className="w-36">
                        <div className="flex items-center justify-between text-[11px] font-bold text-[#334155] tabular-nums dark:text-[#CBD5E1]">
                          <span>{progress.label}</span>
                          <span>{progress.pct}%</span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E2E8F0] dark:bg-[#2C303A]">
                          <div
                            className="h-full rounded-full bg-[#DB2777] transition-all duration-300"
                            style={{ width: `${progress.pct}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3.5 text-right align-middle">
                      <p className="text-sm font-extrabold text-[#082567] tabular-nums dark:text-white">
                        ₹{brief.budgetInr.toLocaleString("en-IN")}
                      </p>
                    </td>

                    <td className="px-5 py-3.5 text-right align-middle">
                      <div className="inline-flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setDrawer({
                              kind: "review",
                              briefId: brief.id,
                              title: brief.title,
                              freelancer: brief.freelancerName,
                              notes: brief.draftNotes ?? [],
                              onAddNote: handleAddDraftNote,
                              onApprove:
                                brief.releasedMilestones < 3
                                  ? () => handleReleaseMilestone(brief)
                                  : undefined,
                            })
                          }
                          className="rounded-lg border border-[var(--iw-border)] bg-[var(--iw-surface)] px-3 py-1.5 text-xs font-bold text-[#082567] transition-colors hover:border-[#DB2777] hover:text-[#DB2777] dark:border-[var(--iw-border)] dark:bg-[var(--iw-bg)] dark:text-white dark:hover:border-[#DB2777] dark:hover:text-[#DB2777]"
                        >
                          Review
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDrawer({
                              kind: "messages",
                              peer: brief.freelancerName,
                              context: brief.title,
                            })
                          }
                          aria-label={`Message ${brief.freelancerName}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--iw-border)] bg-[var(--iw-surface)] text-[#334155] transition-colors hover:border-[#082567] hover:text-[#082567] dark:border-[var(--iw-border)] dark:bg-[var(--iw-bg)] dark:text-[#CBD5E1] dark:hover:border-white dark:hover:text-white"
                        >
                          <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filteredBriefs.length === 0 && (
            <div className="px-6 py-10 text-center">
              <p className="text-sm font-bold text-[#082567] dark:text-white">
                No brand deals match the current filter.
              </p>
              <button
                type="button"
                onClick={() => setFilter("All")}
                className="mt-3 rounded-full bg-[#DB2777] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#BE185D]"
              >
                Reset Filter
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Row 2 — Right Status Rail (4 cols) */}
      <aside className="col-span-12 flex flex-col gap-5 lg:col-span-4 lg:gap-6">
        {/* My Squad Card */}
        <section id="creator-squad" className="dash-card dash-card-interactive scroll-mt-24 p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold tracking-tight text-[#082567] dark:text-white">
              My Squad
            </h2>
            <span className="rounded-full bg-[var(--dash-accent-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[#DB2777] tabular-nums">
              {squadMembers.length} pinned
            </span>
          </div>
          <p className="mt-0.5 text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
            Trusted freelancers ready for 1-click re-hire.
          </p>

          <div className="mt-4 space-y-2.5">
            {squadMembers.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[var(--iw-border)] bg-[var(--iw-surface-alt)] p-4 text-xs font-medium text-[#64748B] dark:border-[var(--iw-border)] dark:bg-[var(--iw-bg)] dark:text-[#94A3B8]">
                Pin any specialist below to keep them here.
              </p>
            ) : (
              squadMembers.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between gap-2.5 rounded-xl border border-[var(--iw-border)] bg-[var(--iw-surface-alt)] p-2.5 dark:border-[var(--iw-border)] dark:bg-[var(--iw-bg)]"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#082567] text-xs font-extrabold text-white dark:bg-[#132B66]">
                      {member.initials}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#082567] dark:text-white">
                        {member.name}
                      </p>
                      <p className="truncate text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                        {member.category}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setRehireTarget(member);
                        setModalOpen(true);
                      }}
                      className="rounded-full bg-[#DB2777] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#BE185D]"
                    >
                      Re-hire
                    </button>
                    <button
                      type="button"
                      onClick={() => togglePin(member)}
                      aria-label={`Remove ${member.name}`}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[#64748B] hover:bg-white hover:text-[#082567] dark:text-[#94A3B8] dark:hover:bg-[#12141A] dark:hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Direct Brand Offers Card */}
        <section className="dash-card dash-card-interactive p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Briefcase
                className="h-4 w-4 text-[#082567] dark:text-[#CBD5E1]"
                aria-hidden="true"
              />
              <h2 className="text-lg font-bold tracking-tight text-[#082567] dark:text-white">
                Brand Offers
              </h2>
            </div>
            <Link
              href="/campaigns"
              className="text-xs font-bold text-[#DB2777] hover:underline"
            >
              View all
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {offers.map((offer) => (
              <div
                key={offer.id}
                className="rounded-xl border border-[#082567]/15 bg-[var(--iw-surface-alt)] p-3.5 dark:border-[#082567]/35"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-bold text-[#082567] dark:text-white">
                    {offer.brand}
                  </p>
                  <span className="shrink-0 rounded-full bg-[var(--dash-accent-soft)] px-2 py-0.5 text-[10px] font-bold text-[#DB2777] tabular-nums">
                    ₹{offer.payoutInr.toLocaleString("en-IN")}
                  </span>
                </div>
                <p className="mt-1 text-xs font-medium text-[#334155] dark:text-[#CBD5E1]">
                  {offer.campaignTitle}
                </p>
                <p className="mt-1 text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                  {offer.deliverables[0]} · Due {offer.draftDue}
                </p>
                {offer.status !== "pending" && (
                  <p className="mt-1.5 text-[10px] font-bold uppercase tracking-[0.08em] text-[#DB2777]">
                    {offer.status === "accepted" ? "Accepted" : "Declined"}
                  </p>
                )}
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveOffer(offer)}
                    className="h-8 rounded-lg bg-[#DB2777] text-xs font-bold text-white transition-colors hover:bg-[#BE185D]"
                  >
                    View Details
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDrawer({
                        kind: "messages",
                        peer: offer.brand,
                        context: offer.campaignTitle,
                      })
                    }
                    className="h-8 rounded-lg border border-[#082567]/20 bg-[var(--iw-surface)] text-xs font-bold text-[#082567] transition-colors hover:border-[#DB2777] hover:text-[#DB2777] dark:border-[#082567]/40 dark:text-white"
                  >
                    Reply
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* SLA Policy Card */}
        <section className="dash-card dash-card-interactive p-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B] dark:text-[#94A3B8]">
            Delivery Policy
          </p>
          <p className="mt-2 text-xs leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
            Direct collaboration across every creative category. The{" "}
            <strong className="text-[#082567] dark:text-white">48-hour SLA</strong>{" "}
            applies strictly to video editors.
          </p>
        </section>
      </aside>

      {/* Row 3 — Full-Width 4-Column Recommended Specialists Strip */}
      <section className="col-span-12 space-y-4 pt-1">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-[#082567] dark:text-white">
            Recommended Specialists
          </h2>
          <p className="mt-0.5 text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
            Demo talent across every freelance category — pin favorites to My Squad.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {filteredTalent.map((talent) => {
            const pinned = pinnedIds.includes(talent.id);
            return (
              <div
                key={talent.id}
                className="dash-card dash-card-interactive flex h-full flex-col justify-between p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#082567] text-xs font-extrabold text-white dark:bg-[#132B66]">
                        {talent.initials}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[#082567] dark:text-white">
                          {talent.name}
                        </p>
                        <p className="truncate text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
                          {talent.category}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => togglePin(talent)}
                      aria-label={pinned ? `Unpin ${talent.name}` : `Pin ${talent.name}`}
                      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                        pinned
                          ? "border-[var(--dash-accent-border)] bg-[var(--dash-accent-soft)] text-[#DB2777]"
                          : "border-[var(--iw-border)] bg-[var(--iw-surface)] text-[#64748B] hover:border-[#DB2777] hover:text-[#DB2777] dark:border-[var(--iw-border)] dark:bg-[var(--iw-bg)] dark:text-[#94A3B8]"
                      }`}
                    >
                      <Heart
                        className="h-3.5 w-3.5"
                        fill={pinned ? "currentColor" : "none"}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  <p className="mt-3 text-xs font-medium leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                    {talent.role} · {talent.tools}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {talent.isSla48h && (
                      <span className="rounded-full bg-[var(--dash-accent-soft)] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#DB2777] tabular-nums">
                        48h SLA
                      </span>
                    )}
                    {talent.skills.slice(0, 2).map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full bg-[var(--iw-surface-alt)] px-2.5 py-0.5 text-[10px] font-bold text-[#64748B] dark:bg-[var(--iw-bg)] dark:text-[#94A3B8]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between gap-2 border-t border-[var(--iw-border)] pt-3.5 dark:border-[var(--iw-border)]">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#64748B] dark:text-[#94A3B8]">
                      From
                    </p>
                    <p className="text-sm font-black text-[#082567] tabular-nums dark:text-white">
                      ₹{talent.startingRateInr.toLocaleString("en-IN")}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setRehireTarget(talent);
                      setModalOpen(true);
                    }}
                    className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[#DB2777] px-3.5 text-xs font-bold text-white transition-colors hover:bg-[#BE185D]"
                  >
                    <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                    Invite
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Live DB fallback (only shown when real Supabase records exist) */}
      {(campaigns.length > 0 || assignments.length > 0) && (
        <section className="col-span-12 grid grid-cols-1 gap-5 lg:grid-cols-2">
          {campaigns.length > 0 && (
            <div className="dash-card dash-card-interactive p-5">
              <h3 className="text-lg font-bold tracking-tight text-[#082567] dark:text-white">
                Live Brand Campaigns
              </h3>
              <div className="mt-3 space-y-2.5">
                {campaigns.slice(0, 3).map((c) => (
                  <Link
                    key={c.id}
                    href={`/campaigns/${c.id}`}
                    className="block rounded-xl border border-[var(--iw-border)] bg-[var(--iw-surface-alt)] p-3.5 transition-colors hover:border-[#DB2777] dark:border-[var(--iw-border)] dark:bg-[var(--iw-bg)]"
                  >
                    <p className="text-sm font-bold text-[#082567] dark:text-white">
                      {c.title}
                    </p>
                    <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#94A3B8]">
                      {c.objective}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          )}
          {assignments.length > 0 && (
            <div className="dash-card dash-card-interactive p-5">
              <h3 className="text-lg font-bold tracking-tight text-[#082567] dark:text-white">
                Live Assignments
              </h3>
              <div className="mt-3 space-y-2.5">
                {assignments.slice(0, 3).map((a) => (
                  <AssignmentRow key={a.id} assignment={a} />
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      <PostBriefModal
        key={rehireTarget?.id ?? "new-brief"}
        open={modalOpen}
        rehireTarget={rehireTarget}
        onClose={() => {
          setModalOpen(false);
          setRehireTarget(null);
        }}
        onCreate={(newBrief) => {
          setBriefs((prev) => [newBrief, ...prev]);
          setFilter("All");
          pushToast({
            title: "Talent brief sent (demo)",
            description: `"${newBrief.title}" added to your deliverables.`,
            variant: "success",
          });
        }}
      />

      {/* Detailed Structured Review Center */}
      <ReviewCenterSection
        reviews={reviews}
        onApprove={(rev) =>
          pushToast({
            title: `Approved ${rev.version}`,
            description: `"${rev.assignmentTitle}" (${rev.brand}) marked ready.`,
            variant: "success",
          })
        }
        onRequestChanges={(rev, note) => {
          noteSeqRef.current += 1;
          const newEntry = {
            id: `tn-${noteSeqRef.current}`,
            time: "Note",
            text: note,
          };
          setReviews((prev) =>
            prev.map((item) =>
              item.id === rev.id
                ? {
                    ...item,
                    timestampedNotes: [...item.timestampedNotes, newEntry],
                  }
                : item
            )
          );
          pushToast({
            title: "Revision note added",
            description: `Sent to ${rev.reviewerName} for ${rev.version}.`,
            variant: "info",
          });
        }}
        onOpenPreview={(rev) =>
          setDrawer({
            kind: "review",
            briefId: rev.id,
            title: `${rev.assignmentTitle} (${rev.version})`,
            freelancer: rev.reviewerName,
            notes: rev.timestampedNotes.map((n) => ({
              id: n.id,
              timestamp: n.time,
              note: n.text,
            })),
          })
        }
      />

      <BrandOfferModal
        offer={activeOffer}
        onClose={() => setActiveOffer(null)}
        onAccept={(offer) => {
          setOffers((prev) =>
            prev.map((o) =>
              o.id === offer.id ? { ...o, status: "accepted" } : o
            )
          );
          setActiveOffer(null);
          pushToast({
            title: `Accepted ${offer.brand} offer`,
            description: `"${offer.campaignTitle}" added to your queue (demo).`,
            variant: "success",
          });
        }}
        onDecline={(offer) => {
          setOffers((prev) =>
            prev.map((o) =>
              o.id === offer.id ? { ...o, status: "declined" } : o
            )
          );
          setActiveOffer(null);
          pushToast({
            title: `Declined ${offer.brand} offer`,
            description: "Marked declined in demo workspace.",
            variant: "info",
          });
        }}
        onReply={(offer) =>
          setDrawer({
            kind: "messages",
            peer: offer.brand,
            context: offer.campaignTitle,
          })
        }
      />

      <DemoActionDrawer
        state={drawer}
        onClose={() => setDrawer({ kind: "closed" })}
      />
    </div>
  );
}

export function StatCard({
  label,
  value,
}: {
  label: string;
  value: string;
  accent?: "teal" | "saffron" | "emerald" | "rose";
  delay?: string;
}) {
  return (
    <div className="dash-card dash-card-interactive p-5">
      <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B] dark:text-[#94A3B8]">
        {label}
      </p>
      <p className="mt-3 text-3xl font-black tracking-tight text-[#082567] tabular-nums dark:text-white">
        {value}
      </p>
    </div>
  );
}

export function AssignmentRow({
  assignment,
}: {
  assignment: AssignmentSummary;
}) {
  return (
    <div className="rounded-xl border border-[var(--iw-border)] bg-[var(--iw-surface-alt)] p-4 dark:border-[var(--iw-border)] dark:bg-[var(--iw-bg)]">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="text-sm font-bold text-[#082567] dark:text-white">
          {assignment.title}
        </h3>
        <span className="rounded-full bg-[var(--dash-accent-soft)] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#DB2777]">
          {assignment.status}
        </span>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-[#64748B] tabular-nums dark:text-[#94A3B8]">
        <span>₹{assignment.budgetInr.toLocaleString("en-IN")}</span>
        <span>
          Assigned{" "}
          {new Date(assignment.assignedAt).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })}
        </span>
      </div>
    </div>
  );
}
