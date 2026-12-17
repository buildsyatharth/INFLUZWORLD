'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

import { getBrands, getCampaigns } from '@/lib/data';
import { formatINRCompact, formatFollowers } from '@/lib/format';
import type { Creator } from '@/types/creators';
import type { Editor } from '@/types/editors';
import { useFocusTrap } from '@/components/header/useFocusTrap';

type Person = Creator | Editor;

interface TalentQuickViewProps {
  open: boolean;
  person: Person | null;
  onClose: () => void;
}

function slugify(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function portraitUrl(name: string) {
  return `/media/talent/${slugify(name)}.svg`;
}

function stableIndex(id: string, count: number): number {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = ((hash << 5) - hash + id.charCodeAt(i)) | 0;
  }
  return Math.abs(hash) % count;
}

export function TalentQuickView({ open, person, onClose }: TalentQuickViewProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [brokenPortraits, setBrokenPortraits] = useState<Set<string>>(new Set());

  // Focus trap: Tab cycles inside the modal, ESC closes it, focus returns to
  // the card that triggered it when it closes.
  useFocusTrap(ref, open, onClose);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  if (!open || !person) return null;

  const isCreator = 'followers' in person;
  const isEditor = 'turnaroundHours' in person;
  const firstName = person.name.split(' ')[0] ?? '';

  // Recent campaign: deterministic pick from open campaigns so the same person
  // always shows the same campaign.
  const openCampaigns = getCampaigns().filter((c) => c.status === 'open');
  const brands = new Map(getBrands().map((b) => [b.id, b]));
  const campaign =
    openCampaigns.length > 0
      ? openCampaigns[stableIndex(person.id, openCampaigns.length)]
      : null;
  const brand = campaign ? brands.get(campaign.brandId) : undefined;

  const svg = portraitUrl(person.name);
  const portraitFailed = brokenPortraits.has(person.id);

  const turnaround = isEditor
    ? `${person.turnaroundHours}-hour managed edit`
    : 'Briefs delivered per campaign brief';
  const followerLine = isEditor
    ? 'Vetted editor'
    : person.followers <= 100_000
      ? 'Micro-creator tier (10K–100K followers)'
      : 'Creator tier (100K+ followers)';

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div
      className="home-talent-backdrop"
      onClick={handleBackdropClick}
    >
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="home-talent-modal-title"
        tabIndex={-1}
        className={`home-talent-modal ${
          reducedMotion ? '' : 'home-talent-modal--enter'
        }`}
        style={{
          transition: reducedMotion ? 'none' : 'opacity 300ms ease, transform 300ms ease',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="home-talent-close"
          onClick={onClose}
          aria-label="Close quick view"
        >
          ×
        </button>

        <div className="home-talent-grid">
          {portraitFailed ? (
            <div
              className="home-talent-image-fallback"
              aria-hidden="true"
              style={{ aspectRatio: 1 }}
            >
              {initials(person.name)}
            </div>
          ) : (
            <Image
              src={svg}
              alt={`${person.name}, ${person.role}`}
              width={800}
              height={800}
              sizes="(max-width: 768px) 320px, 360px"
              className="home-talent-modal-image"
              loading="eager"
              decoding="async"
              unoptimized
              onError={(e) => {
                (e.target as HTMLImageElement).onerror = null;
                setBrokenPortraits((prev) => new Set(prev).add(person.id));
              }}
            />
          )}
          <div className="home-talent-content">
            <h2 id="home-talent-modal-title" className="home-talent-modal-name">
              {person.name}
            </h2>
            <p className="home-talent-modal-meta">
              {person.city} · {person.role}
            </p>
            <div className="home-talent-languages">
              {person.languages.map((lang) => (
                <span key={lang} className="home-talent-chip">
                  {lang}
                </span>
              ))}
            </div>
            {isCreator ? (
              <p className="home-talent-modal-follower-line">
                {formatFollowers(person.followers)} followers · {followerLine}
              </p>
            ) : (
              <p className="home-talent-modal-follower-line">{followerLine}</p>
            )}

            <h3 className="home-talent-modal-sub">Bio</h3>
            <p className="home-talent-modal-bio">
              {person.bio ?? `No bio available for ${person.name} yet.`}
            </p>

            <h3 className="home-talent-modal-sub">Top skills</h3>
            <div className="home-talent-skills">
              {person.skills.slice(0, 3).map((skill) => (
                <span key={skill} className="home-talent-chip">
                  {skill}
                </span>
              ))}
            </div>

            <h3 className="home-talent-modal-sub">Turnaround</h3>
            <p className="home-talent-modal-turnaround">{turnaround}</p>

            <h3 className="home-talent-modal-sub">Recent campaign</h3>
            <div className="home-talent-campaign">
              {campaign && brand ? (
                <>
                  <p className="home-talent-campaign-title">{campaign.title}</p>
                  <p className="home-talent-campaign-meta">
                    {brand.companyName} · {brand.city} ·
                    {formatINRCompact(campaign.budgetInr)} · {campaign.niche}
                  </p>
                </>
              ) : (
                <p>No open campaigns right now.</p>
              )}
            </div>

            <Link
              href="/signup"
              className="home-talent-join home-cta-button"
              aria-label={`Join Influzworld to work with ${firstName}`}
            >
              Join Influzworld to work with {firstName}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}