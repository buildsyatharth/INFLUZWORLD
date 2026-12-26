"use client";

import { useEffect, useState } from "react";
import { Bell, CheckCircle2, Clock, FileVideo, Send, Upload, X } from "lucide-react";
import { validateAssetFile, type AssetKind } from "@/lib/storage";
import type { DraftNote } from "@/lib/demo-data";
import { useToast } from "@/components/ui/ToastStack";

export type DemoDrawerMode =
  | { kind: "closed" }
  | { kind: "notifications"; heading: string; items: readonly string[] }
  | { kind: "messages"; peer: string; context: string }
  | {
      kind: "review";
      briefId: string;
      title: string;
      freelancer: string;
      notes: readonly DraftNote[];
      onAddNote?: (briefId: string, timestamp: string, note: string) => void;
      onApprove?: () => void;
    }
  | { kind: "upload"; title: string; isVideoEdit: boolean };

type DemoActionDrawerProps = {
  state: DemoDrawerMode;
  onClose: () => void;
};

/**
 * Sapphire Light/Dark slide-over drawer for notifications, messages, draft review, and uploads.
 */
export default function DemoActionDrawer({
  state,
  onClose,
}: DemoActionDrawerProps) {
  const { pushToast } = useToast();
  const [draftMsg, setDraftMsg] = useState("");
  const [messages, setMessages] = useState<string[]>([
    "Hey! Brief details and references are synced inside this workspace.",
    "Awesome — sharing the milestone update once ready.",
  ]);
  const [uploadStatus, setUploadStatus] = useState<string>("");
  const [uploadError, setUploadError] = useState<string>("");
  const [noteTime, setNoteTime] = useState("0:14");
  const [noteText, setNoteText] = useState("");

  useEffect(() => {
    if (state.kind === "closed") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [state.kind, onClose]);

  if (state.kind === "closed") return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setUploadStatus("");
    setUploadError("");
    if (!file || state.kind !== "upload") return;

    const kind: AssetKind = state.isVideoEdit ? "video_deliverable" : "thumbnail";
    const result = validateAssetFile(
      { name: file.name, type: file.type, size: file.size },
      kind
    );

    if (!result.ok) {
      setUploadError(result.error);
      pushToast({
        title: "File check failed",
        description: result.error,
        variant: "info",
      });
      return;
    }

    setUploadStatus(
      `Ready for Supabase Storage (${result.policy.bucket}/${result.sanitizedName}).`
    );
    pushToast({
      title: "Deliverable validated (demo)",
      description: `${result.sanitizedName} passed size & MIME checks.`,
      variant: "success",
    });
  };

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftMsg.trim()) return;
    setMessages((prev) => [...prev, draftMsg.trim()]);
    setDraftMsg("");
    pushToast({
      title: "Message sent (demo)",
      description: "Stored in local preview state.",
      variant: "success",
      durationMs: 2200,
    });
  };

  const submitDraftNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (state.kind !== "review" || !noteText.trim()) return;
    const ts = noteTime.trim() || "0:00";
    state.onAddNote?.(state.briefId, ts, noteText.trim());
    setNoteText("");
  };

  return (
    <div
      className="fixed inset-0 z-[110] flex justify-end"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="fixed inset-0 bg-[#12141A]/60 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[var(--iw-border)] bg-[var(--iw-surface)] text-[#334155] dark:border-[var(--iw-border)] dark:bg-[var(--iw-surface)] dark:text-[#CBD5E1]">
        <div className="flex h-20 items-center justify-between border-b border-[var(--iw-border)] px-6 dark:border-[var(--iw-border)]">
          <div className="flex items-center gap-2.5">
            {state.kind === "notifications" && (
              <Bell className="h-4 w-4 text-[var(--dash-accent)]" aria-hidden="true" />
            )}
            {state.kind === "review" && (
              <FileVideo className="h-4 w-4 text-[var(--dash-accent)]" aria-hidden="true" />
            )}
            {state.kind === "upload" && (
              <Upload className="h-4 w-4 text-[var(--dash-accent)]" aria-hidden="true" />
            )}
            <h2 className="text-lg font-bold tracking-tight text-[#082567] dark:text-white">
              {state.kind === "notifications"
                ? state.heading
                : state.kind === "messages"
                  ? `Chat · ${state.peer}`
                  : state.kind === "review"
                    ? "Draft Review (Demo)"
                    : "Upload Deliverable"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--iw-border)] bg-[var(--iw-surface-alt)] text-[#082567] transition-colors hover:border-[#082567] dark:border-[var(--iw-border)] dark:bg-[var(--iw-bg)] dark:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-6">
          {state.kind === "notifications" && (
            <ul className="space-y-3">
              {state.items.map((item) => (
                <li
                  key={item}
                  className="rounded-xl border border-[var(--iw-border)] bg-[var(--iw-surface-alt)] p-4 text-sm font-medium text-[#334155] dark:border-[var(--iw-border)] dark:bg-[var(--iw-bg)] dark:text-[#CBD5E1]"
                >
                  {item}
                </li>
              ))}
            </ul>
          )}

          {state.kind === "messages" && (
            <div className="space-y-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B] dark:text-[#94A3B8]">
                {state.context} · Demo Thread
              </p>
              {messages.map((msg, idx) => (
                <div
                  key={`${msg}-${idx}`}
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm font-medium ${
                    idx % 2 === 1
                      ? "ml-auto bg-[#082567] text-white dark:bg-[#132B66]"
                      : "border border-[var(--iw-border)] bg-[var(--iw-surface-alt)] text-[#334155] dark:border-[var(--iw-border)] dark:bg-[var(--iw-bg)] dark:text-[#CBD5E1]"
                  }`}
                >
                  {msg}
                </div>
              ))}
            </div>
          )}

          {state.kind === "review" && (
            <div className="space-y-5">
              <div className="flex aspect-video items-center justify-center rounded-2xl border border-[var(--iw-border)] bg-[var(--iw-surface-alt)] p-6 text-center dark:border-[var(--iw-border)] dark:bg-[var(--iw-bg)]">
                <div>
                  <FileVideo className="mx-auto h-10 w-10 text-[var(--dash-accent)]" aria-hidden="true" />
                  <p className="mt-3 text-sm font-bold text-[#082567] dark:text-white">
                    {state.title}
                  </p>
                  <p className="mt-1 text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
                    Review preview placeholder · By {state.freelancer}
                  </p>
                </div>
              </div>

              {state.onAddNote && (
                <form
                  onSubmit={submitDraftNote}
                  className="space-y-3 rounded-2xl border border-[var(--iw-border)] bg-[var(--iw-surface-alt)] p-4 dark:border-[var(--iw-border)] dark:bg-[var(--iw-bg)]"
                >
                  <label className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B] dark:text-[#94A3B8]">
                    <Clock className="h-3.5 w-3.5 text-[var(--dash-accent)]" aria-hidden="true" />
                    Add Timestamped Note
                  </label>
                  <div className="flex gap-2">
                    <input
                      value={noteTime}
                      onChange={(e) => setNoteTime(e.target.value)}
                      placeholder="0:14"
                      aria-label="Timestamp"
                      className="h-10 w-20 shrink-0 rounded-xl border border-[var(--iw-border)] bg-[var(--iw-surface)] px-2.5 text-xs font-bold text-[#082567] tabular-nums focus:border-[var(--dash-accent)] focus:outline-none dark:border-[var(--iw-border)] dark:bg-[var(--iw-bg)] dark:text-white"
                    />
                    <input
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                      placeholder="Tighten intro cut..."
                      aria-label="Feedback note"
                      className="h-10 min-w-0 flex-1 rounded-xl border border-[var(--iw-border)] bg-[var(--iw-surface)] px-3 text-xs font-medium text-[#082567] placeholder:text-[#64748B] focus:border-[var(--dash-accent)] focus:outline-none dark:border-[var(--iw-border)] dark:bg-[var(--iw-bg)] dark:text-white dark:placeholder:text-[#94A3B8]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex h-9 w-full items-center justify-center rounded-full bg-[#082567] text-xs font-bold text-white transition-opacity hover:opacity-95 dark:bg-[#132B66]"
                  >
                    Attach Note
                  </button>
                </form>
              )}

              <div className="space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B] dark:text-[#94A3B8]">
                  Saved Notes ({state.notes.length})
                </p>
                {state.notes.length === 0 ? (
                  <p className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
                    No timestamped feedback added yet.
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {state.notes.map((n) => (
                      <li
                        key={n.id}
                        className="flex items-start gap-2.5 rounded-xl border border-[var(--iw-border)] bg-[var(--iw-surface-alt)] px-3 py-2.5 text-xs dark:border-[var(--iw-border)] dark:bg-[var(--iw-bg)]"
                      >
                        <span
                          className="shrink-0 rounded-md px-1.5 py-0.5 font-bold tabular-nums"
                          style={{
                            backgroundColor: "var(--dash-accent-soft)",
                            color: "var(--dash-accent)",
                          }}
                        >
                          {n.timestamp}
                        </span>
                        <span className="font-medium text-[#334155] dark:text-[#CBD5E1]">
                          {n.note}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {state.onApprove && (
                <button
                  type="button"
                  onClick={() => {
                    state.onApprove?.();
                    onClose();
                  }}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full text-sm font-bold text-white transition-opacity hover:opacity-95"
                  style={{ backgroundColor: "var(--dash-accent)" }}
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Approve &amp; Release Milestone
                </button>
              )}
            </div>
          )}

          {state.kind === "upload" && (
            <div className="space-y-4">
              <p className="text-sm font-medium text-[#334155] dark:text-[#CBD5E1]">
                Validating against{" "}
                <code className="rounded bg-[var(--iw-surface-alt)] px-1.5 py-0.5 text-xs font-bold text-[#082567] dark:bg-[var(--iw-bg)] dark:text-white">
                  src/lib/storage.ts
                </code>{" "}
                ({state.isVideoEdit ? "MP4/MOV/WEBM up to 250 MB" : "JPG/PNG/WEBP up to 10 MB"}).
              </p>
              <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[#CBD5E1] bg-[var(--iw-surface-alt)] p-8 text-center transition-colors hover:border-[var(--dash-accent)] dark:border-[var(--iw-border)] dark:bg-[var(--iw-bg)]">
                <Upload className="h-8 w-8 text-[var(--dash-accent)]" aria-hidden="true" />
                <span className="text-sm font-bold text-[#082567] dark:text-white">
                  Select file to validate
                </span>
                <span className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
                  {state.title}
                </span>
                <input
                  type="file"
                  className="sr-only"
                  onChange={handleFileChange}
                />
              </label>
              {uploadStatus && (
                <p
                  className="rounded-xl px-3.5 py-2.5 text-xs font-bold"
                  style={{
                    backgroundColor: "var(--dash-accent-soft)",
                    color: "var(--dash-accent)",
                  }}
                >
                  {uploadStatus}
                </p>
              )}
              {uploadError && (
                <p className="rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-300">
                  {uploadError}
                </p>
              )}
            </div>
          )}
        </div>

        {state.kind === "messages" && (
          <form
            onSubmit={sendMessage}
            className="flex items-center gap-2 border-t border-[var(--iw-border)] p-4 dark:border-[var(--iw-border)]"
          >
            <input
              value={draftMsg}
              onChange={(e) => setDraftMsg(e.target.value)}
              placeholder="Write a demo reply..."
              className="h-10 flex-1 rounded-full border border-[var(--iw-border)] bg-[var(--iw-surface-alt)] px-4 text-sm font-medium text-[#082567] placeholder:text-[#64748B] focus:border-[var(--dash-accent)] focus:outline-none dark:border-[var(--iw-border)] dark:bg-[var(--iw-bg)] dark:text-white dark:placeholder:text-[#94A3B8]"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-white transition-opacity hover:opacity-95"
              style={{ backgroundColor: "var(--dash-accent)" }}
            >
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
