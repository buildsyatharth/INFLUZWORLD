'use client';

import { useCallback, useMemo, useRef, useState } from 'react';

import { getReviews } from '@/lib/data';
import type { Review } from '@/types/reviews';

const STATUS_CONFIG = {
  Reviewed: { bg: 'rgba(176, 137, 104, 0.15)', border: 'rgba(176, 137, 104, 0.45)', text: '#B08968' },
  Pending: { bg: 'rgba(245, 158, 11, 0.15)', border: 'rgba(245, 158, 11, 0.45)', text: '#F59E0B' },
  Approved: { bg: 'rgba(16, 185, 129, 0.15)', border: 'rgba(16, 185, 129, 0.45)', text: '#10B981' },
} as const;

type ReviewStatus = keyof typeof STATUS_CONFIG;

function statusOf(index: number): ReviewStatus {
  return (['Reviewed', 'Pending', 'Approved'][index % 3] as ReviewStatus);
}

// Hindi glosses for the derived review comments, matching the bilingual
// pattern already used across the front page (e.g. रिव्यू टाइमलाइन).
const HINDI_GLOSS: Record<string, string> = {
  rv_001: 'शानदार काम!',
  rv_002: 'तेज़ और पेशेवर',
  rv_003: 'उम्मीदों से बढ़कर',
  rv_004: 'समय पर डिलीवरी',
  rv_005: 'नतीजों से खुश',
  rv_006: 'बढ़िया क्रिएटिव डायरेक्शन',
  rv_007: 'पेशेवर और समय पर',
  rv_008: 'उत्कृष्ट काम',
  rv_009: 'फिर साथ काम करूंगा',
  rv_010: 'अच्छा संवाद',
  rv_011: 'ब्रीफ के मुताबिक डिलीवर',
};

interface TimelineItem {
  id: string;
  author: string;
  role?: string;
  comment: string;
  timestamp: string; // ISO-8601
  status: ReviewStatus;
  seekTime: number; // seconds into the video
  hint?: string; // Hindi gloss
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }); // e.g. 5 Apr 2026
}

function formatTime(seconds: number): string {
  const total = Math.max(0, Math.floor(Number(seconds) || 0));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`; // e.g. 14:32
}

export default function HomeReviewTimeline() {
  const reviews: Review[] = getReviews();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [userComments, setUserComments] = useState<TimelineItem[]>([]);
  const [draft, setDraft] = useState('');

  // Distribute review items across the video timeline so each one has a
  // distinct seek point. User-added comments carry their own seek time.
  const timeline = useMemo((): TimelineItem[] => {
    const derived: TimelineItem[] = reviews.map((review, index) => ({
      id: review.id,
      author: review.author,
      role: review.role,
      comment: review.comment,
      timestamp: review.timestamp,
      status: statusOf(index),
      seekTime: reviews.length === 1 ? 0 : (index / (reviews.length - 1)) * duration,
      hint: HINDI_GLOSS[review.id],
    }));
    return [...derived, ...userComments].sort((a, b) => a.seekTime - b.seekTime);
  }, [reviews, duration, userComments]);

  const selected = timeline.find((item) => item.id === selectedId);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const promise = video.paused ? video.play() : Promise.resolve(video.pause());
    promise.then(() => setPlaying(!video.paused)).catch(() => setPlaying(false));
  }, []);

  const seekTo = useCallback(
    (seconds: number) => {
      const video = videoRef.current;
      if (!video || !ready) return;
      video.currentTime = Math.min(Math.max(0, seconds), duration || 0);
    },
    [ready, duration]
  );

  const onLoadedMetadata = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    setDuration(video.duration);
    setReady(true);
    setCurrentTime(video.currentTime);
  }, []);

  const onTimeUpdate = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    setCurrentTime(video.currentTime);
    setPlaying(!video.paused);
  }, []);

  const selectItem = useCallback(
    (item: TimelineItem) => {
      seekTo(item.seekTime);
      setSelectedId(item.id);
    },
    [seekTo]
  );

  const addComment = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const text = draft.trim();
      if (!text || !videoRef.current) return;
      const video = videoRef.current;
      const item: TimelineItem = {
        id: `user-${Date.now()}`,
        author: 'You',
        comment: text,
        timestamp: new Date().toISOString(),
        status: 'Pending',
        seekTime: video.currentTime,
        hint: 'नई टिप्पणी',
      };
      setUserComments((prev) => [item, ...prev]);
      setDraft('');
      inputRef.current?.focus();
    },
    [draft]
  );

  const playLabel = playing ? 'Pause video' : 'Play video';

  return (
    <div
      className="relative flex flex-col gap-4 rounded-xl border border-white/10 bg-[#0B0B0C]/40 backdrop-blur-sm p-6 md:p-8"
      style={{ maxWidth: '520px', width: '100%' }}
    >
      {/* Video area with working local poster and custom controls */}
      <div className="relative aspect-video w-full rounded-lg overflow-hidden bg-[#0B0B0C]">
        <video
          ref={videoRef}
          poster="/media/review/review-poster.png"
          src="/media/review/review-placeholder.mp4"
          playsInline
          onLoadedMetadata={onLoadedMetadata}
          onDurationChange={() => setDuration(videoRef.current?.duration ?? 0)}
          onTimeUpdate={onTimeUpdate}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onError={() => setError(true)}
          aria-label="Review timeline video"
        />
        {!ready && !error && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-[10px] uppercase tracking-wider text-[#F6F3EE]/50 home-small">
              Loading…
            </span>
          </div>
        )}
        {error && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-[10px] uppercase tracking-wider text-[#F6F3EE]/50 home-small">
              Local clip unavailable — replace /media/review/review-placeholder.mp4
            </span>
          </div>
        )}
        <button
          type="button"
          className="home-review-button home-review-play absolute left-4 bottom-4"
          onClick={togglePlay}
          aria-pressed={playing}
          aria-label={playLabel}
        >
          {playing ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="6" y="7" width="4" height="10" />
              <rect x="14" y="7" width="4" height="10" />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="5 3 19 12 5 21" />
            </svg>
          )}
        </button>
        <div className="absolute bottom-4 left-16 right-4 flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <input
              type="range"
              min="0"
              max={duration || 0}
              value={currentTime}
              step="1"
              className="home-review-scrubber flex-1 h-1"
              onChange={(event) => seekTo(Number(event.currentTarget.value))}
              aria-label="Seek video"
              aria-valuenow={currentTime}
              aria-valuemin={0}
              aria-valuemax={duration || 0}
              disabled={!ready}
            />
            <span className="home-review-time text-[10px] font-semibold home-small">{formatTime(currentTime)}</span>
            <span className="home-review-duration text-[10px] font-semibold home-small">{formatTime(duration || 0)}</span>
          </div>
        </div>
      </div>

      <h3 className="text-xs uppercase tracking-[0.15em] font-semibold mb-2 home-small">
        Review timeline · रिव्यू टाइमलाइन
      </h3>

      <div className="relative pl-4 space-y-4">
        <div className="absolute left-0 top-0 bottom-0 w-[1px] bg-[#F6F3EE]/30" />
        {timeline.map((item) => {
          const status = STATUS_CONFIG[item.status];
          return (
            <button
              type="button"
              key={item.id}
              className="home-review-button home-review-item flex gap-3 relative"
              onClick={() => selectItem(item)}
              aria-current={selectedId === item.id ? true : undefined}
              aria-label={
                `Review from ${item.author}, ${formatDate(item.timestamp)}, ${item.status}. ` +
                `Comment: ${item.comment}.`
              }
            >
              <div
                className="w-2.5 h-2.5 rounded-full border-2 z-10"
                style={{
                  borderColor:
                    item.status === 'Approved'
                      ? status.border
                      : item.status === 'Reviewed'
                        ? status.border
                        : '#F6F3EE/40',
                  backgroundColor:
                    item.status === 'Approved'
                      ? status.text
                      : item.status === 'Reviewed'
                        ? 'transparent'
                        : '#0B0B0C',
                }}
              />
              <div className="flex-1 bg-[#F6F3EE]/5 p-3 rounded-sm border border-[#F6F3EE]/10">
                <div className="flex justify-between items-baseline mb-1">
                  <span className="text-sm font-medium text-[#F6F3EE] home-review-title">
                    {item.comment}{item.hint ? ` · ${item.hint}` : ''}
                  </span>
                  <span className="text-[10px] uppercase tracking-wider text-[#F6F3EE]/50 home-small">
                    {formatDate(item.timestamp)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-[#F6F3EE]/60 home-small">
                    {item.author}{item.role ? ` · ${item.role}` : ''}
                  </span>
                  <span
                    className="text-[10px] font-medium uppercase tracking-wider px-2 py-0.5 rounded border home-review-chip"
                    style={{ color: status.text, borderColor: status.border, backgroundColor: status.bg }}
                  >
                    {item.status}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {selectedId && selected && (
        <blockquote className="home-review-selected">
          {`“${selected.comment}” — ${selected.author}${selected.role ? `, ${selected.role}` : ''} · at ${formatTime(selected.seekTime)}`}
        </blockquote>
      )}

      {/* Leave a timestamped comment — local state only, no backend */}
      <form onSubmit={addComment} className="flex flex-col sm:flex-row gap-3">
        <label
          htmlFor="home-review-comment"
          className="home-review-label text-[10px] uppercase tracking-wider font-semibold home-small"
        >
          Leave a timestamped comment · टिप्पणी जोड़ें
        </label>
        <input
          id="home-review-comment"
          ref={inputRef}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') addComment(event as React.FormEvent);
          }}
          placeholder="Add a frame-accurate note…"
          className="flex-1 border border-[#F6F3EE]/10 rounded-sm bg-[#0B0B0C]/30 p-2 text-xs home-small focus-visible:outline-2 focus-visible:outline-offset-2"
          disabled={!ready || error}
        />
        <button
          type="submit"
          className="home-review-button home-review-add border border-[#F6F3EE]/20 rounded-sm px-3 py-1.5 text-xs home-small uppercase tracking-wider hover:bg-white/10 disabled:opacity-50 disabled:pointer-events-none"
          disabled={!draft.trim() || !ready || error}
        >
          Add · जोड़ें
        </button>
      </form>
      <p className="text-[10px] text-[#F6F3EE]/40 home-small">
        Comments live in local session state only — no backend, clears on reload.
      </p>
    </div>
  );
}