"use client";

import { useState } from "react";
import { Clock, ShieldCheck, Sparkles, X } from "lucide-react";
import {
  BRIEF_TEMPLATES,
  CREATOR_CATEGORIES,
  type BriefTemplate,
  type CreatorBriefCategory,
  type DemoCreatorBrief,
  type DemoFreelancerProfile,
} from "@/lib/demo-data";

type PostBriefModalProps = {
  open: boolean;
  onClose: () => void;
  onCreate: (brief: DemoCreatorBrief) => void;
  rehireTarget?: DemoFreelancerProfile | null;
};

/**
 * Sapphire Light/Dark campaign modal (Creator Orange #DB2777) with 1-click templates
 * and live payout summary.
 */
export default function PostBriefModal({
  open,
  onClose,
  onCreate,
  rehireTarget,
}: PostBriefModalProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<CreatorBriefCategory>(
    rehireTarget?.category ?? "Video Editing"
  );
  const [budget, setBudget] = useState(
    rehireTarget ? String(rehireTarget.startingRateInr) : "10000"
  );
  const [referenceUrl, setReferenceUrl] = useState("");
  const [description, setDescription] = useState("");
  const [activeTemplateId, setActiveTemplateId] = useState<string | null>(null);
  const [error, setError] = useState("");

  if (!open) return null;

  const isVideoEditing = category === "Video Editing";
  const numericBudget = Math.max(0, Number(budget) || 0);

  const applyTemplate = (tpl: BriefTemplate) => {
    setActiveTemplateId(tpl.id);
    setTitle(tpl.title);
    setCategory(tpl.category);
    setBudget(String(tpl.budgetInr));
    setDescription(tpl.description);
    setError("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Please add a brief title.");
      return;
    }
    if (numericBudget < 500) {
      setError("Minimum demo brief budget is ₹500.");
      return;
    }

    const newBrief: DemoCreatorBrief = {
      id: `brief-demo-${Date.now()}`,
      title: title.trim(),
      category,
      freelancerName: rehireTarget ? rehireTarget.name : "Open for Freelancers (Demo)",
      freelancerInitials: rehireTarget ? rehireTarget.initials : "OF",
      budgetInr: numericBudget,
      releasedMilestones: 0,
      ...(isVideoEditing ? { slaCountdown: "48h left on 48h SLA" } : {}),
      timelineLabel: isVideoEditing
        ? "48h managed edit SLA"
        : "Custom timeline agreed in brief",
      description:
        description.trim() || "New talent brief sent from the Creator workspace.",
      ...(referenceUrl.trim() ? { referenceUrl: referenceUrl.trim() } : {}),
      draftNotes: [],
      isDemo: true,
    };

    onCreate(newBrief);
    setTitle("");
    setBudget("10000");
    setReferenceUrl("");
    setDescription("");
    setActiveTemplateId(null);
    setError("");
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="post-brief-title"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#12141A]/65 p-4 backdrop-blur-[2px]"
    >
      <div className="max-h-[92vh] w-full max-w-[600px] overflow-y-auto rounded-2xl border border-[var(--iw-border)] bg-[var(--iw-surface)] p-6 text-[#334155] dark:border-[var(--iw-border)] dark:bg-[var(--iw-surface)] dark:text-[#CBD5E1] sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex rounded-full bg-[var(--dash-accent-soft)] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-[#DB2777]">
              {rehireTarget
                ? `Re-hire · ${rehireTarget.name} (Demo)`
                : "Demo Mode · Client State"}
            </span>
            <h2
              id="post-brief-title"
              className="mt-2 text-2xl font-extrabold tracking-tight text-[#082567] dark:text-white"
            >
              New Talent Brief
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--iw-border)] bg-[var(--iw-surface-alt)] text-[#082567] transition-colors hover:border-[#082567] dark:border-[var(--iw-border)] dark:bg-[var(--iw-bg)] dark:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* 1-Click Templates */}
        <div className="mt-5">
          <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B] dark:text-[#94A3B8]">
            <Sparkles className="h-3.5 w-3.5 text-[#DB2777]" aria-hidden="true" />
            1-Click Templates
          </p>
          <div className="flex flex-wrap gap-2">
            {BRIEF_TEMPLATES.map((tpl) => {
              const selected = activeTemplateId === tpl.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => applyTemplate(tpl)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                    selected
                      ? "bg-[var(--dash-accent-soft)] text-[#DB2777] ring-2 ring-[var(--accent-border)]"
                      : "bg-[var(--iw-surface-alt)] text-[#334155] hover:text-[#082567] dark:bg-[var(--iw-bg)] dark:text-[#CBD5E1] dark:hover:text-white"
                  }`}
                >
                  {tpl.label}
                </button>
              );
            })}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B] dark:text-[#94A3B8]">
              Brief Title
            </label>
            <input
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setError("");
              }}
              placeholder="e.g. Launch Reel Pack (4x vertical cuts)"
              className="h-11 w-full rounded-xl border border-[var(--iw-border)] bg-[var(--iw-surface-alt)] px-4 text-sm font-medium text-[#082567] placeholder:text-[#64748B] focus:border-[#DB2777] focus:bg-[var(--iw-surface)] focus:outline-none dark:border-[var(--iw-border)] dark:bg-[var(--iw-bg)] dark:text-white dark:placeholder:text-[#94A3B8] dark:focus:bg-[#12141A]"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B] dark:text-[#94A3B8]">
                Category
              </label>
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as CreatorBriefCategory)
                }
                className="h-11 w-full rounded-xl border border-[var(--iw-border)] bg-[var(--iw-surface-alt)] px-3 text-sm font-semibold text-[#082567] focus:border-[#DB2777] focus:bg-[var(--iw-surface)] focus:outline-none dark:border-[var(--iw-border)] dark:bg-[var(--iw-bg)] dark:text-white dark:focus:bg-[#12141A]"
              >
                {CREATOR_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B] dark:text-[#94A3B8]">
                Budget (₹)
              </label>
              <input
                type="number"
                min={500}
                step={100}
                value={budget}
                onChange={(e) => {
                  setBudget(e.target.value);
                  setError("");
                }}
                className="h-11 w-full rounded-xl border border-[var(--iw-border)] bg-[var(--iw-surface-alt)] px-4 text-sm font-bold text-[#082567] tabular-nums focus:border-[#DB2777] focus:bg-[var(--iw-surface)] focus:outline-none dark:border-[var(--iw-border)] dark:bg-[var(--iw-bg)] dark:text-white dark:focus:bg-[#12141A]"
              />
            </div>
          </div>

          {isVideoEditing ? (
            <div className="inline-flex items-center gap-2 rounded-full bg-[var(--dash-accent-soft)] px-3.5 py-1.5 text-xs font-bold text-[#DB2777]">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              48-hour Video Editor SLA enabled
            </div>
          ) : (
            <p className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
              The 48-hour SLA applies strictly to Video Editing. Custom
              timelines apply for {category}.
            </p>
          )}

          {/* Simple Payout Summary */}
          <div className="flex items-center justify-between rounded-2xl border border-[var(--iw-border)] bg-[var(--iw-surface-alt)] px-4 py-3.5 dark:bg-[var(--iw-bg)]">
            <span className="flex items-center gap-2 text-xs font-bold text-[#082567] dark:text-white">
              <ShieldCheck className="h-4 w-4 text-[#DB2777]" aria-hidden="true" />
              Total Payout
            </span>
            <span className="text-lg font-black text-[#DB2777] tabular-nums">
              ₹{numericBudget.toLocaleString("en-IN")}
            </span>
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B] dark:text-[#94A3B8]">
              References Link (optional)
            </label>
            <input
              value={referenceUrl}
              onChange={(e) => setReferenceUrl(e.target.value)}
              placeholder="https://drive.google.com/... or Notion brief link"
              className="h-11 w-full rounded-xl border border-[var(--iw-border)] bg-[var(--iw-surface-alt)] px-4 text-sm font-medium text-[#082567] placeholder:text-[#64748B] focus:border-[#DB2777] focus:bg-[var(--iw-surface)] focus:outline-none dark:border-[var(--iw-border)] dark:bg-[var(--iw-bg)] dark:text-white dark:placeholder:text-[#94A3B8] dark:focus:bg-[#12141A]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B] dark:text-[#94A3B8]">
              Brief Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Share goals, style references, deliverables, and revision notes..."
              className="w-full rounded-xl border border-[var(--iw-border)] bg-[var(--iw-surface-alt)] p-3 text-sm font-medium text-[#082567] placeholder:text-[#64748B] focus:border-[#DB2777] focus:bg-[var(--iw-surface)] focus:outline-none dark:border-[var(--iw-border)] dark:bg-[var(--iw-bg)] dark:text-white dark:placeholder:text-[#94A3B8] dark:focus:bg-[#12141A]"
            />
          </div>

          {error && (
            <p className="rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-300">
              {error}
            </p>
          )}

          <div className="flex flex-wrap justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-10 rounded-full border border-[var(--iw-border)] bg-[var(--iw-surface)] px-5 text-sm font-bold text-[#334155] transition-colors hover:border-[#082567] hover:text-[#082567] dark:border-[var(--iw-border)] dark:bg-[var(--iw-bg)] dark:text-[#CBD5E1] dark:hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-10 rounded-full bg-[#DB2777] px-6 text-sm font-bold text-white transition-colors hover:bg-[#BE185D]"
            >
              Send Brief
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
