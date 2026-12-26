"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Bookmark,
  CheckCircle2,
  Clock,
  FolderKanban,
  MessageSquare,
  Send,
  ShieldCheck,
  Upload,
  Wallet,
} from "lucide-react";
import {
  CREATOR_FILTER_PILLS,
  DEMO_FREELANCER_GIGS,
  DEMO_OPEN_BRIEFS,
  type CreatorFilterPill,
  type DemoFreelancerGig,
} from "@/lib/demo-data";
import NumberOdometer from "@/components/ui/NumberOdometer";
import { useToast } from "@/components/ui/ToastStack";
import DemoActionDrawer, { type DemoDrawerMode } from "./DemoActionDrawer";

function gigProgress(stage: 0 | 1 | 2 | 3) {
  if (stage === 0) return { pct: 0, label: "Kickoff" };
  if (stage === 1) return { pct: 50, label: "In Review" };
  if (stage === 2) return { pct: 80, label: "Revisions" };
  return { pct: 100, label: "Paid" };
}

/**
 * Freelancer Bento Workspace (Sapphire + Pink #EA580C, Light + Dark mode).
 */
export default function FreelancerPanel({
  searchQuery = "",
  sectionSignal,
}: {
  name?: string;
  searchQuery?: string;
  sectionSignal?: { id: string; seq: number };
}) {
  const { pushToast } = useToast();
  const [filter, setFilter] = useState<CreatorFilterPill>("All");
  const [available, setAvailable] = useState(true);
  const [savedBriefIds, setSavedBriefIds] = useState<string[]>([]);
  const [gigs, setGigs] = useState<DemoFreelancerGig[]>([
    ...DEMO_FREELANCER_GIGS,
  ]);
  const [drawer, setDrawer] = useState<DemoDrawerMode>({ kind: "closed" });

  const normalizedQuery = searchQuery.trim().toLowerCase();

  useEffect(() => {
    if (!sectionSignal || sectionSignal.seq === 0) return;
    if (sectionSignal.id === "open-briefs") {
      document.getElementById("freelancer-open-briefs")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    if (sectionSignal.id === "portfolio") {
      document.getElementById("freelancer-earnings")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    const rafId = window.requestAnimationFrame(() => {
      if (sectionSignal.id === "submit-edit") {
        const nextVideo = gigs.find((g) => g.category === "Video Editing") ?? gigs[0];
        if (nextVideo) {
          setDrawer({
            kind: "upload",
            title: nextVideo.title,
            isVideoEdit: nextVideo.category === "Video Editing",
          });
        }
      } else if (sectionSignal.id === "messages") {
        setDrawer({
          kind: "messages",
          peer: "Rohan Verma",
          context: "Tech Launch Reel Pack (3x 45s Cuts)",
        });
      } else if (sectionSignal.id === "sla-queue") {
        setFilter("Video Editing (48h SLA)");
        document.getElementById("freelancer-queue")?.scrollIntoView({ behavior: "smooth" });
      } else if (sectionSignal.id === "active-gigs") {
        setFilter("All");
        document.getElementById("freelancer-queue")?.scrollIntoView({ behavior: "smooth" });
      } else if (sectionSignal.id === "notifications") {
        setDrawer({
          kind: "notifications",
          heading: "Workspace Alerts (Demo)",
          items: [
            "1 video editing order has 14h left on the 48-hour SLA timer.",
            "Rohan Verma approved Milestone 1 on your reel pack.",
            "New open brief in AI Workflows (₹9,500 gross / ₹8,550 net).",
          ],
        });
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [sectionSignal, gigs]);

  const filteredGigs = useMemo(() => {
    return gigs.filter((g) => {
      const catMatch =
        filter === "All"
          ? true
          : filter === "Video Editing (48h SLA)"
            ? g.category === "Video Editing"
            : filter === "Scripts & UGC"
              ? g.category === "Scriptwriting" || g.category === "UGC"
              : g.category === filter;
      if (!catMatch) return false;
      if (!normalizedQuery) return true;
      return (
        g.title.toLowerCase().includes(normalizedQuery) ||
        g.clientName.toLowerCase().includes(normalizedQuery) ||
        g.category.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [gigs, filter, normalizedQuery]);

  const filteredBriefs = useMemo(() => {
    if (!normalizedQuery) return DEMO_OPEN_BRIEFS;
    return DEMO_OPEN_BRIEFS.filter(
      (b) =>
        b.title.toLowerCase().includes(normalizedQuery) ||
        b.clientName.toLowerCase().includes(normalizedQuery) ||
        b.category.toLowerCase().includes(normalizedQuery)
    );
  }, [normalizedQuery]);

  const activeOrderCount = gigs.filter((g) => g.releasedMilestones < 3).length;
  const videoSlaDueCount = gigs.filter(
    (g) => g.category === "Video Editing" && g.releasedMilestones < 3
  ).length;
  const availableBalanceInr = gigs
    .filter((g) => g.releasedMilestones >= 1)
    .reduce((sum, g) => sum + g.budgetInr, 0);
  const pendingPayoutInr = gigs
    .filter((g) => g.releasedMilestones === 0)
    .reduce((sum, g) => sum + g.budgetInr, 0);
  const totalEarnedInr = availableBalanceInr + pendingPayoutInr + 24000;

  const handleSubmitMilestone = (target: DemoFreelancerGig) => {
    if (target.releasedMilestones >= 3) return;
    const next = (target.releasedMilestones + 1) as 1 | 2 | 3;
    setGigs((prev) =>
      prev.map((g) =>
        g.id === target.id ? { ...g, releasedMilestones: next } : g
      )
    );
    pushToast({
      title: `Submitted milestone ${next}/3`,
      description: `${target.clientName} notified for "${target.title}" (demo).`,
      variant: "success",
    });
  };

  const toggleSaveBrief = (briefId: string, title: string) => {
    const exists = savedBriefIds.includes(briefId);
    setSavedBriefIds((prev) =>
      exists ? prev.filter((id) => id !== briefId) : [...prev, briefId]
    );
    pushToast({
      title: exists ? "Removed from saved" : "Brief saved",
      description: `"${title}" updated in your demo list.`,
      variant: exists ? "info" : "success",
    });
  };

  const kpis = [
    {
      label: "Active Orders",
      value: String(activeOrderCount),
      badge: `${videoSlaDueCount} video SLA`,
      Icon: FolderKanban,
    },
    {
      label: "48h SLA On-Time Rate",
      value: "98%",
      badge: "Video editors only",
      Icon: CheckCircle2,
    },
    {
      label: "Available Balance",
      value: `₹${availableBalanceInr.toLocaleString("en-IN")}`,
      badge: "Ready to withdraw",
      Icon: ShieldCheck,
    },
    {
      label: "Total Earned",
      value: `₹${totalEarnedInr.toLocaleString("en-IN")}`,
      badge: "Verified payouts",
      Icon: Wallet,
    },
  ];

  return (
    <div id="dashboard-panel-freelancer" className="grid grid-cols-12 gap-5 lg:gap-6">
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
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--dash-accent-soft)] px-2.5 py-1 text-[11px] font-bold text-[#EA580C] tabular-nums">
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-[#EA580C]"
                    aria-hidden="true"
                  />
                  {kpi.badge}
                </span>
              </div>
            </div>
          </motion.div>
        );
      })}

      {/* Row 2 — 48-Hour Delivery Queue (8 cols) */}
      <section
        id="freelancer-queue"
        className="dash-card dash-card-interactive col-span-12 scroll-mt-24 overflow-hidden lg:col-span-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--iw-border)] px-5 py-4 dark:border-[var(--iw-border)] sm:px-6">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-[#082567] dark:text-white">
              48-Hour Delivery Queue
            </h2>
            <p className="mt-0.5 text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
              Demo data · 48h timer applies strictly to video editing orders.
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
          aria-label="Filter orders by category"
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
                    ? "bg-[var(--dash-accent-soft)] text-[#EA580C] ring-2 ring-[var(--accent-border)]"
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
                  Order / Client
                </th>
                <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B] dark:text-[#94A3B8]">
                  Timer / Status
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
              {filteredGigs.map((gig) => {
                const progress = gigProgress(gig.releasedMilestones);
                const isVideo = gig.category === "Video Editing";

                return (
                  <tr
                    key={gig.id}
                    className="transition-colors hover:bg-[var(--iw-surface-alt)] dark:hover:bg-[#12141A]/50"
                  >
                    <td className="px-5 py-3.5 text-left align-middle">
                      <p className="text-sm font-bold text-[#082567] dark:text-white">
                        {gig.title}
                      </p>
                      <p className="mt-0.5 text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
                        {gig.clientName} · {gig.category}
                      </p>
                    </td>

                    <td className="px-4 py-3.5 text-left align-middle">
                      {isVideo && gig.slaCountdown ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--dash-accent-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[#EA580C] tabular-nums">
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          {gig.slaCountdown}
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-[var(--iw-surface-alt)] px-2.5 py-0.5 text-[11px] font-bold text-[#334155] dark:bg-[var(--iw-bg)] dark:text-[#CBD5E1]">
                          Custom Timeline
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-3.5 text-left align-middle">
                      <div className="w-36">
                        <div className="flex items-center justify-between text-[11px] font-bold text-[#334155] tabular-nums dark:text-[#CBD5E1]">
                          <span>{progress.label}</span>
                          <span>{progress.pct}%</span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E2E8F0] dark:bg-[#2C303A]">
                          <div
                            className="h-full rounded-full bg-[#EA580C] transition-all duration-300"
                            style={{ width: `${progress.pct}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3.5 text-right align-middle">
                      <p className="text-sm font-extrabold text-[#082567] tabular-nums dark:text-white">
                        ₹{gig.budgetInr.toLocaleString("en-IN")}
                      </p>
                    </td>

                    <td className="px-5 py-3.5 text-right align-middle">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setDrawer({
                              kind: "upload",
                              title: gig.title,
                              isVideoEdit: isVideo,
                            })
                          }
                          aria-label={`Upload deliverable for ${gig.title}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--iw-border)] bg-[var(--iw-surface)] text-[#334155] transition-colors hover:border-[#EA580C] hover:text-[#EA580C] dark:border-[var(--iw-border)] dark:bg-[var(--iw-bg)] dark:text-[#CBD5E1] dark:hover:border-[#EA580C] dark:hover:text-[#EA580C]"
                        >
                          <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          disabled={gig.releasedMilestones >= 3}
                          onClick={() => handleSubmitMilestone(gig)}
                          className="rounded-full bg-[#EA580C] px-3.5 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#C2410C] disabled:cursor-not-allowed disabled:bg-[#E2E8F0] disabled:text-[#64748B] dark:disabled:bg-[#2C303A] dark:disabled:text-[#64748B]"
                        >
                          {gig.releasedMilestones >= 3 ? "Done" : "Submit"}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDrawer({
                              kind: "messages",
                              peer: gig.clientName,
                              context: gig.title,
                            })
                          }
                          aria-label={`Message ${gig.clientName}`}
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

          {filteredGigs.length === 0 && (
            <div className="px-6 py-10 text-center">
              <p className="text-sm font-bold text-[#082567] dark:text-white">
                No orders match the current filter.
              </p>
              <button
                type="button"
                onClick={() => setFilter("All")}
                className="mt-3 rounded-full bg-[#EA580C] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#C2410C]"
              >
                Reset Filter
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Row 2 — Focused Status Rail (4 cols) */}
      <aside className="col-span-12 flex flex-col gap-5 lg:col-span-4 lg:gap-6">
        {/* Availability Card */}
        <section className="dash-card dash-card-interactive p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B] dark:text-[#94A3B8]">
                Booking Status
              </p>
              <h2 className="mt-1 text-lg font-bold tracking-tight text-[#082567] dark:text-white">
                {available ? "Available for Work" : "Paused / Busy"}
              </h2>
            </div>
            <span
              className={`h-3 w-3 rounded-full ${
                available ? "bg-[#EA580C]" : "bg-[#94A3B8]"
              }`}
              aria-hidden="true"
            />
          </div>
          <p className="mt-1.5 text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
            Toggle whether creators and brands can invite you to direct briefs.
          </p>
          <button
            type="button"
            onClick={() => {
              const next = !available;
              setAvailable(next);
              pushToast({
                title: next
                  ? "Status: Available for Work"
                  : "Status: Paused / Busy",
                description: "Demo availability toggle updated.",
                variant: next ? "success" : "info",
              });
            }}
            className={`mt-4 h-10 w-full rounded-full text-xs font-bold transition-colors ${
              available
                ? "bg-[var(--dash-accent-soft)] text-[#EA580C] ring-2 ring-[var(--accent-border)]"
                : "border border-[var(--iw-border)] bg-[var(--iw-surface-alt)] text-[#082567] dark:border-[var(--iw-border)] dark:bg-[var(--iw-bg)] dark:text-white"
            }`}
          >
            {available ? "Switch to Paused" : "Go Available"}
          </button>
        </section>

        {/* Simple Payout Summary Card — zero fees or split details */}
        <section id="freelancer-earnings" className="dash-card dash-card-interactive scroll-mt-24 p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold tracking-tight text-[#082567] dark:text-white">
              Your Payout
            </h2>
            <span className="rounded-full bg-[var(--dash-accent-soft)] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#EA580C]">
              Direct
            </span>
          </div>

          <div className="mt-4 space-y-3 text-sm">
            <div className="flex items-center justify-between rounded-xl border border-[var(--iw-border)] bg-[var(--iw-surface-alt)] px-3.5 py-3 dark:bg-[var(--iw-bg)]">
              <span className="font-medium text-[#334155] dark:text-[#CBD5E1]">
                Available Balance
              </span>
              <span className="text-base font-black text-[#EA580C] tabular-nums">
                ₹{availableBalanceInr.toLocaleString("en-IN")}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-[var(--iw-border)] bg-[var(--iw-surface-alt)] px-3.5 py-3 dark:bg-[var(--iw-bg)]">
              <span className="font-medium text-[#334155] dark:text-[#CBD5E1]">
                Pending Payout
              </span>
              <span className="font-bold text-[#082567] tabular-nums dark:text-white">
                ₹{pendingPayoutInr.toLocaleString("en-IN")}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-[#082567]/15 px-1 pt-3 dark:border-[#082567]/35">
              <span className="font-bold text-[#082567] dark:text-white">
                Total Earned
              </span>
              <span className="text-lg font-black text-[#082567] tabular-nums dark:text-white">
                ₹{totalEarnedInr.toLocaleString("en-IN")}
              </span>
            </div>
          </div>
        </section>

        {/* SLA Scope Card */}
        <section className="dash-card dash-card-interactive p-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B] dark:text-[#94A3B8]">
            SLA Scope
          </p>
          <p className="mt-2 text-xs leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
            Open to all freelance crafts. The{" "}
            <strong className="text-[#082567] dark:text-white">
              48-hour delivery SLA
            </strong>{" "}
            applies strictly to video editing briefs; other categories follow
            custom brief timelines.
          </p>
        </section>
      </aside>

      {/* Row 3 — Full-Width 4-Column Open Briefs Marketplace Strip */}
      <section
        id="freelancer-open-briefs"
        className="col-span-12 scroll-mt-24 space-y-4 pt-1"
      >
        <div>
          <h2 className="text-lg font-bold tracking-tight text-[#082567] dark:text-white">
            Open Briefs Marketplace
          </h2>
          <p className="mt-0.5 text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
            Demo briefs across all freelance categories.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {filteredBriefs.map((brief) => {
            const saved = savedBriefIds.includes(brief.id);

            return (
              <div
                key={brief.id}
                className="dash-card dash-card-interactive flex h-full flex-col justify-between p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[var(--iw-surface-alt)] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] text-[#64748B] dark:bg-[var(--iw-bg)] dark:text-[#94A3B8]">
                      {brief.category}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleSaveBrief(brief.id, brief.title)}
                      aria-label={saved ? `Unsave ${brief.title}` : `Save ${brief.title}`}
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
                        saved
                          ? "border-[var(--dash-accent-border)] bg-[var(--dash-accent-soft)] text-[#EA580C]"
                          : "border-[var(--iw-border)] bg-[var(--iw-surface)] text-[#64748B] hover:border-[#EA580C] hover:text-[#EA580C] dark:border-[var(--iw-border)] dark:bg-[var(--iw-bg)] dark:text-[#94A3B8]"
                      }`}
                    >
                      <Bookmark
                        className="h-3.5 w-3.5"
                        fill={saved ? "currentColor" : "none"}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  <h3 className="mt-3 text-sm font-bold leading-snug text-[#082567] dark:text-white">
                    {brief.title}
                  </h3>
                  <p className="mt-1.5 text-xs font-medium leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                    {brief.summary}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] font-bold">
                    <span className="text-[#64748B] dark:text-[#94A3B8]">
                      {brief.clientName}
                    </span>
                    {brief.isSla48h ? (
                      <span className="rounded-full bg-[var(--dash-accent-soft)] px-2 py-0.5 text-[#EA580C] tabular-nums">
                        48h SLA
                      </span>
                    ) : (
                      <span className="rounded-full bg-[var(--iw-surface-alt)] px-2 py-0.5 text-[#64748B] tabular-nums dark:bg-[var(--iw-bg)] dark:text-[#94A3B8]">
                        {brief.turnaround}
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between gap-2 border-t border-[var(--iw-border)] pt-3.5 dark:border-[var(--iw-border)]">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#64748B] dark:text-[#94A3B8]">
                      Your Payout
                    </p>
                    <p className="text-sm font-black text-[#082567] tabular-nums dark:text-white">
                      ₹{brief.budgetInr.toLocaleString("en-IN")}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      pushToast({
                        title: `Applied to "${brief.title}"`,
                        description: `Proposal sent to ${brief.clientName} (demo).`,
                        variant: "success",
                      })
                    }
                    className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[#EA580C] px-3.5 text-xs font-bold text-white transition-colors hover:bg-[#C2410C]"
                  >
                    <Send className="h-3 w-3" aria-hidden="true" />
                    Apply
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <DemoActionDrawer
        state={drawer}
        onClose={() => setDrawer({ kind: "closed" })}
      />
    </div>
  );
}
