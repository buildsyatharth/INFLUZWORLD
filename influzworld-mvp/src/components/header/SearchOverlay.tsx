// src/components/header/SearchOverlay.tsx — Instant full-screen search across
// creators, editors, campaigns and journal notes from the JSON loaders.
//
// Fuzzy matches on name, city, niche and title; results are grouped by type.
// Fully keyboard operable: arrows move the highlight, Enter opens, ESC closes.

'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

import { getCampaigns, getCreators, getEditors, getJournal } from '@/lib/data';
import { formatINR } from '@/lib/frontendStore';
import { scrollToAnchor } from '@/lib/anchors';
import { ICON_CLOSE } from './icons';
import { useFocusTrap } from './useFocusTrap';

interface SearchOverlayProps {
  open: boolean;
  onClose: () => void;
  scrolled: boolean;
}

type Kind = 'creator' | 'editor' | 'campaign' | 'journal';

interface RawHit {
  kind: Kind;
  title: string;
  meta: string;
  href: string;
}

interface ScoredHit {
  hit: RawHit;
  score: number;
}

interface IndexedHit {
  scored: ScoredHit;
  globalIdx: number;
}

const GROUP_BY: Record<Kind, { label: string; order: number }> = {
  creator: { label: 'Creators', order: 0 },
  editor: { label: 'Editors', order: 1 },
  campaign: { label: 'Campaigns', order: 2 },
  journal: { label: 'Journal', order: 3 },
};

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s]|_/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function bestIndex(field: string, token: string): number | null {
  const hay = normalize(field);
  const needle = normalize(token);
  if (!needle) return null;
  const index = hay.indexOf(needle);
  return index >= 0 ? index : null;
}

/**
 * Fuzzy substring match: every query token must occur in at least one field.
 * Score is the sum of the earliest positions — lower is a better match.
 */
function matchScore(fields: string[], query: string): number | null {
  const tokens = normalize(query).split(/\s+/).filter(Boolean);
  if (!tokens.length) return null;
  let score = 0;
  for (const token of tokens) {
    let best: number | null = null;
    for (const field of fields) {
      const index = bestIndex(field, token);
      if (index !== null && (best === null || index < best)) {
        best = index;
      }
    }
    if (best === null) return null;
    score += best;
  }
  return score;
}

export default function SearchOverlay({
  open,
  onClose,
  scrolled,
}: SearchOverlayProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [highlighted, setHighlighted] = useState(-1);
  const router = useRouter();

  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useFocusTrap(containerRef, open, onClose);

  useEffect(() => {
    if (open && inputRef.current) {
      inputRef.current.focus();
    }
  }, [open]);

  useEffect(() => {
    if (highlighted < 0) return;
    const el = containerRef.current?.querySelector<HTMLElement>('[data-highlighted]');
    el?.scrollIntoView({ block: 'nearest', behavior: reducedMotion ? 'auto' : 'smooth' });
  }, [highlighted, reducedMotion]);

  const hits = useMemo<ScoredHit[]>(() => {
    const q = query.trim();
    if (!q) return [];
    const results: ScoredHit[] = [];

    for (const c of getCreators()) {
      const score = matchScore([c.name, c.city, ...c.niche], q);
      if (score !== null) {
        results.push({
          hit: {
            kind: 'creator',
            title: c.name,
            meta: `${c.city} · ${c.niche[0]}`,
            href: '/creators',
          },
          score,
        });
      }
    }
    for (const e of getEditors()) {
      const score = matchScore([e.name, e.city], q);
      if (score !== null) {
        results.push({
          hit: {
            kind: 'editor',
            title: e.name,
            meta: `${e.city} · ${e.specialty}`,
            href: '/campaigns',
          },
          score,
        });
      }
    }
    for (const camp of getCampaigns()) {
      const score = matchScore([camp.title, camp.niche], q);
      if (score !== null) {
        results.push({
          hit: {
            kind: 'campaign',
            title: camp.title,
            meta: `${camp.niche} · ${formatINR(camp.budgetInr)}`,
            href: '/campaigns',
          },
          score,
        });
      }
    }
    for (const j of getJournal()) {
      const score = matchScore([j.title], q);
      if (score !== null) {
        results.push({
          hit: { kind: 'journal', title: j.title, meta: j.date, href: j.to },
          score,
        });
      }
    }

    return results.sort(
      (a, b) =>
        a.score - b.score ||
        GROUP_BY[a.hit.kind].order - GROUP_BY[b.hit.kind].order ||
        a.hit.title.localeCompare(b.hit.title),
    );
  }, [query]);

  const hitsByGroup = useMemo(() => {
    const byGroup = new Map<Kind, ScoredHit[]>();
    for (const hit of hits) {
      const list = byGroup.get(hit.hit.kind) ?? [];
      list.push(hit);
      byGroup.set(hit.hit.kind, list);
    }
    return byGroup;
  }, [hits]);

  // Stable group order with a running global index (used for highlight refs).
  const groupedHits = useMemo<{ kind: Kind; items: IndexedHit[] }[]>(() => {
    const groups: { kind: Kind; items: IndexedHit[] }[] = [];
    let globalIdx = 0;
    for (const kind of ['creator', 'editor', 'campaign', 'journal'] as Kind[]) {
      const list = hitsByGroup.get(kind) ?? [];
      if (!list.length) continue;
      groups.push({ kind, items: list.map((scored) => ({ scored, globalIdx: globalIdx++ })) });
    }
    return groups;
  }, [hitsByGroup]);

  const navigate = useCallback(
    (href: string) => {
      onClose();
      if (href.startsWith('#')) {
        void scrollToAnchor(href);
      } else {
        router.push(href);
      }
    },
    [onClose, router],
  );

  const handleOverlayKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (!hits.length) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setHighlighted((p) => Math.min(p + 1, hits.length - 1));
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setHighlighted((p) => Math.max(p - 1, 0));
        return;
      }
      if (e.key === 'Enter' && highlighted >= 0) {
        e.preventDefault();
        navigate(hits[highlighted].hit.href);
      }
    },
    [hits, highlighted, onClose, navigate],
  );

  const text = scrolled ? '#0B0B0C' : '#F6F3EE';
  const surface = scrolled ? '#F6F3EE' : '#0B0B0C';

  return (
    <div
      ref={containerRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label="Search"
      className="fixed inset-0 z-[60] flex flex-col"
      style={{ backgroundColor: surface, color: text }}
    >
      {/* Backdrop: taps outside the content panel close the search. */}
      <button
        type="button"
        aria-hidden="true"
        tabIndex={-1}
        className="absolute inset-0"
        onClick={onClose}
        style={{ backgroundColor: 'transparent' }}
      />

      <div className="flex flex-col h-full z-10">
        <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: 'currentColor', opacity: 0.3 }}>
          <span className="text-xs uppercase tracking-[0.2em] font-semibold" style={{ letterSpacing: '0.2em', color: text }}>
            Search
          </span>
          <button
            type="button"
            aria-label="Close search"
            className="w-[44px] h-[44px] rounded-sm flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 transition-colors hover:bg-white/10"
            onClick={onClose}
            style={{
              color: text,
              backgroundColor: 'rgba(246, 243, 238, 0.08)',
              borderColor: 'transparent',
              outlineColor: scrolled ? '#0B0B0C' : '#B08968',
            }}
          >
            {ICON_CLOSE}
          </button>
        </div>

        <div className="flex-1 flex items-center justify-center px-6">
          <input
            ref={inputRef}
            type="text"
            autoComplete="off"
            autoCorrect="off"
            placeholder="Search creators, editors, campaigns…"
            aria-label="Search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setHighlighted(-1);
            }}
            onKeyDown={(e) => handleOverlayKeyDown(e)}
            className="w-full max-w-md border-b-2 border-current bg-transparent outline-none px-4 py-3 text-xl"
            style={{ color: text, caretColor: text }}
          />
        </div>

        <p aria-live="polite" className="sr-only">
          {query.trim() ? `${hits.length} result${hits.length !== 1 ? 's' : ''} for “${query}”` : ''}
        </p>

        <div className="flex-1 overflow-y-auto px-6">
          {!query.trim() && (
            <p className="py-10 text-center" style={{ color: text, opacity: 0.6 }}>
              Search creators, editors, campaigns and journal notes
            </p>
          )}
          {query.trim() && hits.length === 0 && (
            <div className="py-20 text-center" style={{ color: text }}>
              <p>No creators, editors, campaigns or journal notes matched “{query}”.</p>
              <Link
                href="/campaigns"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/campaigns');
                }}
                className="mt-4 inline-block underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{ textDecorationColor: '#B08968', color: '#B08968' }}
              >
                Browse open briefs →
              </Link>
            </div>
          )}
          {query.trim() && hits.length > 0 && (
            <div className="space-y-1">
              {groupedHits.map(({ kind, items }) => (
                <div key={kind} className="pt-4 pb-2 first:pt-0">
                  <h3
                    className="text-xs uppercase tracking-[0.2em] font-semibold"
                    style={{
                      letterSpacing: '0.2em',
                      color: text,
                      opacity: 0.6,
                    }}
                  >
                    {GROUP_BY[kind].label}
                  </h3>
                  {items.map(({ scored, globalIdx }) => (
                    <SearchResultItem
                      key={globalIdx}
                      scored={scored}
                      isHighlighted={highlighted === globalIdx}
                      navigate={navigate}
                      onKeyDown={handleOverlayKeyDown}
                      text={text}
                    />
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface SearchResultItemProps {
  scored: ScoredHit;
  isHighlighted: boolean;
  navigate: (href: string) => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
  text: string;
}

function SearchResultItem({
  scored,
  isHighlighted,
  navigate,
  onKeyDown,
  text,
}: SearchResultItemProps) {
  const href = scored.hit.href;
  return (
    <Link
      data-highlighted={isHighlighted}
      href={href}
      onClick={(e) => {
        e.preventDefault();
        navigate(href);
      }}
      onKeyDown={(e) => onKeyDown(e)}
      className="block px-4 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
      style={{
        textDecoration: 'none',
        color: text,
        backgroundColor: isHighlighted ? 'rgba(176, 137, 104, 0.15)' : 'transparent',
        borderLeft: isHighlighted ? `3px solid #B08968` : undefined,
        paddingLeft: isHighlighted ? undefined : '4px',
      }}
    >
      <div className="flex justify-between">
        <span
          className="font-semibold"
          style={{
            fontFamily: 'var(--home-serif)',
            fontStyle: 'italic',
            color: isHighlighted ? '#B08968' : 'inherit',
          }}
        >
          {scored.hit.title}
        </span>
        <span className="text-xs" style={{ opacity: 0.6 }}>
          {scored.hit.meta}
        </span>
      </div>
      <span className="block text-[11px] uppercase tracking-wider mt-1" style={{ opacity: 0.5 }}>
        {href}
      </span>
    </Link>
  );
}

