'use client';

import { useEffect, useRef, useState } from 'react';
import { getBrands } from '@/lib/data';
import { formatINR } from '@/lib/format';

const FEATURED_WORDMARKS = [
  'NorthEast Weaves',
  'RupeeWise Fintech',
  'Chai Tapri Co.',
  'Saffron Skincare',
  'NeemTree Personal Care',
  'Darjeeling Dreams',
];

const AUDIENCE_CARDS = [
  {
    role: 'Creators',
    subtitle: '10K to 100K followers',
    benefits: [
      'Briefs matched to your city and language',
      'Escrow-backed payouts released on cut approval',
      'GST & TDS-compliant invoices generated automatically',
    ],
  },
  {
    role: 'Editors',
    subtitle: 'Vetted post-production bench',
    benefits: [
      '48-hour managed edit slots with clear briefs',
      'Timestamped review loops—zero WhatsApp chaos',
      'Guaranteed milestone payouts from brand escrow',
    ],
  },
  {
    role: 'Brands',
    subtitle: 'Indian D2C & growth teams',
    benefits: [
      'Vetted micro-creators and editors in one pipeline',
      'Transparent ₹ budgets with zero hidden agency markup',
      'Audit-ready GST/TDS documentation on every invoice',
    ],
  },
  {
    role: 'Specialists',
    subtitle: 'Motion, design & audio',
    benefits: [
      'Plug into multi-asset brand campaigns on demand',
      'Structured handoffs with raw footage in the vault',
      'Consistent 48-hour turnarounds and repeat retainers',
    ],
  },
];

interface StatItem {
  target: number;
  prefix?: string;
  suffix?: string;
  formatIndian?: boolean;
  label: string;
}

const STATS: StatItem[] = [
  { target: 48, suffix: 'h', label: 'Turnaround' },
  { target: 20, suffix: '%', label: 'Platform fee on managed campaigns' },
  { target: 1840000, formatIndian: true, label: 'Paid out in demo' },
  { target: 42, label: 'Campaigns completed' },
  { target: 120, suffix: '+', label: 'Creators onboarded' },
];

function CountUpStat({
  stat,
  active,
  reducedMotion,
}: {
  stat: StatItem;
  active: boolean;
  reducedMotion: boolean;
}) {
  const [value, setValue] = useState(reducedMotion ? stat.target : 0);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (!active || hasAnimated.current) return;
    hasAnimated.current = true;

    if (reducedMotion) {
      setValue(stat.target);
      return;
    }

    const durationMs = 950;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const progress = Math.min((now - start) / durationMs, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(stat.target * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [active, reducedMotion, stat.target]);

  const formatted = stat.formatIndian
    ? formatINR(value)
    : `${stat.prefix ?? ''}${value}${stat.suffix ?? ''}`;

  return (
    <div className="flex flex-col items-center text-center px-4 py-6">
      <span
        className="block mb-2 tabular-nums"
        style={{
          fontFamily: 'var(--home-serif)',
          fontStyle: 'italic',
          fontWeight: 400,
          fontSize: 'clamp(2.25rem, 4vw, 3.25rem)',
          lineHeight: 1.05,
          color: '#B08968',
        }}
      >
        {formatted}
      </span>
      <span
        className="text-sm leading-snug max-w-[20ch]"
        style={{
          fontFamily: 'var(--home-sans)',
          color: 'rgba(11, 11, 11, 0.78)',
        }}
      >
        {stat.label}
      </span>
    </div>
  );
}

export default function HomeBrands() {
  const brands = getBrands();
  const allWordmarks = Array.from(
    new Set([
      ...FEATURED_WORDMARKS,
      ...brands.map((b) => b.companyName),
    ])
  );
  const marqueeList = [...allWordmarks, ...allWordmarks];

  const statsRef = useRef<HTMLDivElement>(null);
  const [statsActive, setStatsActive] = useState(false);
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

  useEffect(() => {
    const el = statsRef.current;
    if (!el) return;
    if (reducedMotion) {
      setStatsActive(true);
      return;
    }

    const safety = setTimeout(() => setStatsActive(true), 1500);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStatsActive(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => {
      clearTimeout(safety);
      observer.disconnect();
    };
  }, [reducedMotion]);

  return (
    <section
      id="brands"
      className="home-section relative"
      style={{
        backgroundColor: '#F7F3EC',
        color: '#0B0B0B',
      }}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        {/* Heading */}
        <div className="flex flex-col items-center text-center gap-3 mb-12">
          <span
            className="text-xs uppercase tracking-[0.25em]"
            style={{ fontFamily: 'var(--home-sans)', color: '#7D5A3C' }}
          >
            Brands &amp; Ecosystem
          </span>
          <h2
            className="home-section-headline"
            style={{
              fontFamily: 'var(--home-serif)',
              fontWeight: 400,
              color: '#0B0B0B',
            }}
          >
            Built for Indian D2C &amp; Creator Teams
          </h2>
          <p
            className="max-w-[54ch] text-base md:text-lg"
            style={{
              fontFamily: 'var(--home-sans)',
              color: 'rgba(11, 11, 11, 0.72)',
            }}
          >
            From Shillong handlooms to Mumbai fintechs, brands run structured creator campaigns with predictable timelines.
          </p>
        </div>

        {/* Typographic Brand Wordmark Marquee */}
        <div
          className="overflow-hidden border-y py-6 mb-16"
          style={{ borderColor: 'rgba(11, 11, 11, 0.14)' }}
          aria-label="Participating Indian brands"
        >
          <div
            className="home-mood-track items-center"
            style={{
              animationDuration: '34s',
              animationPlayState: reducedMotion ? 'paused' : 'running',
            }}
          >
            {marqueeList.map((name, idx) => (
              <span
                key={`${name}-${idx}`}
                className="px-6 whitespace-nowrap select-none"
                style={{
                  fontFamily: 'var(--home-serif)',
                  fontStyle: idx % 2 === 0 ? 'italic' : 'normal',
                  fontSize: 'clamp(1.35rem, 2.2vw, 1.85rem)',
                  letterSpacing: '0.04em',
                  color: '#0B0B0B',
                }}
              >
                {name}
              </span>
            ))}
          </div>
        </div>

        {/* Four Audience Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {AUDIENCE_CARDS.map((card) => (
            <article
              key={card.role}
              className="flex flex-col p-6 rounded-sm border transition-colors"
              style={{
                backgroundColor: '#FFFFFF',
                borderColor: 'rgba(11, 11, 11, 0.12)',
              }}
            >
              <span
                className="text-xs uppercase tracking-[0.2em] mb-2"
                style={{ fontFamily: 'var(--home-sans)', color: '#7D5A3C' }}
              >
                {card.subtitle}
              </span>
              <h3
                className="mb-4"
                style={{
                  fontFamily: 'var(--home-serif)',
                  fontStyle: 'italic',
                  fontSize: '1.85rem',
                  fontWeight: 500,
                  color: '#0B0B0B',
                }}
              >
                {card.role}
              </h3>
              <ul className="space-y-2.5 text-sm leading-relaxed">
                {card.benefits.map((benefit) => (
                  <li
                    key={benefit}
                    className="flex items-start gap-2.5"
                    style={{
                      fontFamily: 'var(--home-sans)',
                      color: 'rgba(11, 11, 11, 0.80)',
                    }}
                  >
                    <span
                      aria-hidden="true"
                      className="mt-1.5 w-1.5 h-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: '#B08968' }}
                    />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        {/* Numbers Band */}
        <div
          ref={statsRef}
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 border-t border-b py-6"
          style={{ borderColor: 'rgba(11, 11, 11, 0.14)' }}
        >
          {STATS.map((stat) => (
            <CountUpStat
              key={stat.label}
              stat={stat}
              active={statsActive}
              reducedMotion={reducedMotion}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
