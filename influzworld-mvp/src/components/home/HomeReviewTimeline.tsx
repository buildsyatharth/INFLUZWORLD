'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { getReviews } from '@/lib/data';
import type { Review } from '@/types/reviews';

const VIDEO_DURATION_SECONDS = 30;
const POSTER_SRC = '/media/review/poster.jpg';
const VIDEO_SRC = '/media/review/review-placeholder.mp4';
const MAX_TIMELINE_ITEMS = 6;

const STATUS_CONFIG = {
  Reviewed: { bg: 'rgba(176, 137, 104, 0.15)', border: 'rgba(176, 137, 104, 0.45)', text: '#B08968' },
  Pending: { bg: 'rgba(245, 158, 11, 0.15)', border: 'rgba(245, 158, 11, 0.45)', text: '#F59E0B' },
  Approved: { bg: 'rgba(16, 185, 129, 0.15)', border: 'rgba(16, 185, 129, 0.45)', text: '#10B981' },
} as const;

type ReviewStatus = keyof typeof STATUS_CONFIG;

function statusOf(index: number): ReviewStatus {
  return (['Reviewed', 'Pending', 'Approved'][index % 3] as ReviewStatus);
}

function formatTime(seconds: number): string {
  const total = Math.max(0, Math.floor(Number(seconds) || 0));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

interface TimelineItem {
  id: string;
  author: string;
  role?: string;
  comment: string;
  status: ReviewStatus;
  seekTime: number; // seconds into the video
}

export default function HomeReviewTimeline() {
  const reviews: Review[] = getReviews();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const itemRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  const [duration, setDuration] = useState(VIDEO_DURATION_SECONDS);
  const [currentTime, setCurrentTime] = useState(0);
  const [playing, setPlaying] = useState(false);

  const [draft, setDraft] = useState('');
  const [userComments, setUserComments] = useState<TimelineItem[]>([]);

  // Exactly 6 seeded items from getReviews(), ordered by timestampSeconds
  // ascending so every note falls inside the 30-second clip.
  const seeded = useMemo(() => {
    return reviews
      .filter((review) => review.timestampSeconds != null)
      .sort((a, b) => (a.timestampSeconds ?? 0) - (b.timestampSeconds ?? 0))
      .slice(0, MAX_TIMELINE_ITEMS)
      .map((review, index) => ({
        id: review.id,
        author: review.author,
        role: review.role ?? undefined,
        comment: review.comment,
        status: statusOf(index),
        seekTime: review.timestampSeconds ?? 0,
      }));
  }, [reviews]);

  const items = useMemo(() => {
    const combined = [...seeded, ...userComments];
    combined.sort((a, b) => a.seekTime - b.seekTime);
    return combined;
  }, [seeded, userComments]);

  const playLabel = playing ? 'Pause video' : 'Play video';

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const promise = video.paused ? video.play() : Promise.resolve(video.pause());
    promise.then(() => setPlaying(!video.paused)).catch(() => setPlaying(false));
  }, []);

  const seekTo = useCallback(
    (seconds: number) => {
      const video = videoRef.current;
      if (!video) return;
      video.currentTime = Math.min(Math.max(0, seconds), duration || 0);
    },
    [duration]
  );

  const onLoadedMetadata = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    setDuration(VIDEO_DURATION_SECONDS);
    setReady(true);
    setCurrentTime(video.currentTime);
  }, []);

  const onTimeUpdate = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    setCurrentTime(video.currentTime);
    setPlaying(!video.paused);
  }, []);

  const onError = useCallback(() => setError(true), []);

  const selectItem = useCallback((item: TimelineItem) => {
    seekTo(item.seekTime);
  }, [seekTo]);

  // The active item is the most recent note whose timestamp the video has
  // already passed. Computed during render to avoid an effect -> setState loop.
  const activeId = useMemo(() => {
    let next: string | null = null;
    for (const item of items) {
      if (item.seekTime <= currentTime) next = item.id;
      else break;
    }
    return next;
  }, [currentTime, items]);

  // Scroll the active item into the scrollable list's viewport.
  useEffect(() => {
    if (!activeId) return;
    itemRefs.current.get(activeId)?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [activeId]);

  const addComment = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !videoRef.current) return;
    const video = videoRef.current;
    const item: TimelineItem = {
      id: `user-${Date.now()}`,
      author: 'You',
      comment: text,
      status: 'Pending',
      seekTime: video.currentTime,
    };
    setUserComments((prev) => [item, ...prev]);
    setDraft('');
    inputRef.current?.focus();
  }, [draft]);

  return (
    <div className="w-full lg:min-w-[360px] home-review-card flex flex-col gap-4 rounded-xl border border-white/10 bg-[#0B0B0C]/40 backdrop-blur-sm p-6">
      <div className="flex items-center justify-between gap-4">
        <span className="text-[10px] uppercase tracking-wider font-semibold text-[#B08968]">
          REVIEW TIMELINE
        </span>
        <span className="text-[10px] text-[#F6F3EE]/60">{items.length} notes</span>
      </div>

      <div className="aspect-video w-full rounded-xl overflow-hidden relative bg-[#0B0B0C]">
        <video
          ref={videoRef}
          poster={POSTER_SRC}
          src={VIDEO_SRC}
          playsInline
          loop
          onLoadedMetadata={onLoadedMetadata}
          onDurationChange={() => setDuration(VIDEO_DURATION_SECONDS)}
          onTimeUpdate={onTimeUpdate}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onError={onError}
          aria-label="Review timeline video"
        />
        {!ready && !error && (
          <div className="absolute inset-0 flex items-center justify-center text-[10px] uppercase tracking-wider text-[#F6F3EE]/50">
            Loading…
          </div>
        )}
        {error && (
          <div className="absolute inset-0 flex items-center justify-center p-4 text-center text-[10px] uppercase tracking-wider text-[#F6F3EE]/50">
            Local clip unavailable — replace /media/review/review-placeholder.mp4
          </div>
        )}
        <button
          type="button"
          className="absolute inset-0 z-10 flex items-center justify-center bg-black/40 hover:bg-black/60 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B08968]"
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
        <div className="absolute bottom-3 left-3 right-3 z-20 flex items-center gap-2 px-2 py-1.5 bg-black/50 backdrop-blur-sm rounded-lg">
          <button
            type="button"
            className="flex-none size-6 rounded flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B08968]"
            onClick={togglePlay}
            aria-label={playLabel}
            aria-pressed={playing}
          >
            {playing ? (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="6" y="7" width="4" height="10" />
                <rect x="14" y="7" width="4" height="10" />
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="5 3 19 12 5 21" />
              </svg>
            )}
          </button>
          <input
            type="range"
            min="0"
            max={duration || 0}
            value={currentTime}
            step="1"
            className="flex-1 h-1.5 accent-[#B08968] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B08968]"
            onChange={(event) => seekTo(Number(event.currentTarget.value))}
            aria-label="Seek video"
            aria-valuenow={currentTime}
            aria-valuemin={0}
            aria-valuemax={duration || 0}
            disabled={!ready}
          />
          <span className="flex-none text-[10px] font-semibold text-[#F6F3EE] tabular-nums">
            {formatTime(currentTime)} / {formatTime(duration || 0)}
          </span>
        </div>
      </div>

      <div className="max-h-[320px] overflow-y-auto space-y-2 pr-1 home-review-list" ref={listRef}>
        {items.map((item) => {
          const status = STATUS_CONFIG[item.status];
          const active = activeId === item.id;
          return (
            <button
              type="button"
              key={item.id}
              id={`home-review-item-${item.id}`}
              ref={(el) => {
                if (el) itemRefs.current.set(item.id, el);
                else itemRefs.current.delete(item.id);
              }}
              className={
                'home-review-item grid grid-cols-[56px_minmax(0,1fr)_auto] gap-3 items-start p-3 rounded-lg border border-transparent ' +
                (active ? 'border-l-3 border-l-[#B08968] bg-[#121213]' : 'border-[#F6F3EE]/10') +
                ' hover:bg-[#121213]/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B08968] transition-colors'
              }
              onClick={() => selectItem(item)}
              aria-current={active || undefined}
              aria-label={`Review from ${item.author}, at ${formatTime(item.seekTime)}, ${item.status}. Comment: ${item.comment}.`}
            >
              <span className="flex-none whitespace-nowrap text-[10px] font-semibold text-[#F6F3EE]/70 border border-[#F6F3EE]/10 rounded bg-[#0B0B0C] px-2 py-0.5 leading-none">
                {formatTime(item.seekTime)}
              </span>
              <div className="min-w-0">
                <p className="line-clamp-2 break-words text-sm font-medium text-[#F6F3EE] leading-tight">
                  {item.comment}
                </p>
                <p className="mt-1 text-[10px] text-[#F6F3EE]/60 leading-tight">
                  {item.author}{item.role ? ` · ${item.role}` : ''}
                </p>
              </div>
              <span
                className="flex-none whitespace-nowrap text-[10px] font-semibold uppercase tracking-wider rounded border px-2 py-1 leading-none"
                style={{ color: status.text, borderColor: status.border, backgroundColor: status.bg }}
              >
                {item.status}
              </span>
            </button>
          );
        })}
      </div>
      <form
        onSubmit={addComment}
        className="w-full flex flex-col sm:flex-row gap-2 items-start sm:items-end"
      >
        <input
          id="home-review-draft"
          ref={inputRef}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Add a note at 00:12"
          aria-label="Add a note"
          className="flex-1 min-w-0 border border-[#F6F3EE]/10 rounded-lg bg-[#0B0B0C]/30 px-3 py-2 text-sm text-[#F6F3EE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B08968]"
          disabled={!ready || error}
        />
        <button
          type="submit"
          className="flex-none whitespace-nowrap border border-[#F6F3EE]/20 rounded-lg bg-[#0B0B0C]/40 px-4 py-2 text-sm text-[#F6F3EE] hover:bg-white/10 disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B08968]"
          disabled={!draft.trim() || !ready || error}
        >
          Add comment
        </button>
      </form>
    </div>
  );
}