'use client';

import { useEffect, useRef, useState } from 'react';
import TextReveal from './TextReveal';
import homeContent from '@/data/homeContent';

const STEPS = [
  {
    num: '01',
    title: 'Brief',
    text: 'Share your product, campaign deliverables, target city, and raw footage vault in minutes.',
    icon: (
      <svg
        width="28"
        height="28"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="8" y1="13" x2="16" y2="13" />
        <line x1="8" y1="17" x2="13" y2="17" />
      </svg>
    ),
  },
  {
    num: '02',
    title: 'Match',
    text: 'Get paired with vetted micro-creators (10K–100K) and specialist editors suited to your niche.',
    icon: (
      <svg
        width="28"
        height="28"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="9" cy="7" r="3.5" />
        <path d="M3 20v-1.5A4.5 4.5 0 0 1 7.5 14h3a4.5 4.5 0 0 1 4.5 4.5V20" />
        <circle cx="17.5" cy="8.5" r="2.5" />
        <path d="M17.5 14a4 4 0 0 1 3.5 3.8V20" />
      </svg>
    ),
  },
  {
    num: '03',
    title: '48-hour edit with timestamped review',
    text: 'Vetted editors deliver the first cut in 48 hours with frame-accurate, timestamped review loops.',
    icon: (
      <svg
        width="28"
        height="28"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9" />
        <polyline points="12 7 12 12 15.5 14" />
        <path d="M4 4l3 3" />
      </svg>
    ),
  },
  {
    num: '04',
    title: 'Escrow payout with GST/TDS invoice',
    text: 'Funds held in escrow release on approval, accompanied by GST and TDS-compliant invoices.',
    icon: (
      <svg
        width="28"
        height="28"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <polyline points="9 12 11.2 14.2 15.5 9.8" />
      </svg>
    ),
  },
];

const TRUST_CLAIMS = [
  '48-HOUR TURNAROUND',
  'VETTED EDITORS',
  'TIMESTAMPED REVIEWS',
  'ESCROW & GST/TDS',
];

export default function HomeProcess() {
  const containerRef = useRef(null);
  const [visible, setVisible] = useState(false);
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
    const el = containerRef.current;
    if (!el) return;

    const safetyTimer = setTimeout(() => setVisible(true), 1500);
    const rect = el.getBoundingClientRect();
    const alreadyVisible =
      rect.top < window.innerHeight &&
      rect.bottom > 0 &&
      rect.left < window.innerWidth &&
      rect.right > 0;

    if (reducedMotion || alreadyVisible) {
      setTimeout(() => setVisible(true), 0);
      return () => clearTimeout(safetyTimer);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -10% 0px' }
    );
    observer.observe(el);

    return () => {
      clearTimeout(safetyTimer);
      observer.disconnect();
    };
  }, [reducedMotion]);

  const isRevealed = visible || reducedMotion;

  return (
    <section
      id="how-it-works"
      ref={containerRef}
      className={`home-section home-fade-section relative ${isRevealed ? 'visible' : ''}`}
      style={{
        backgroundColor: 'var(--home-bg)',
        color: 'var(--home-text)',
      }}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="flex flex-col items-center text-center gap-2 mb-14">
          <TextReveal tag="span" animation={homeContent.animation} className="block">
            How it works
          </TextReveal>
          <h2 className="home-section-headline mt-2 mb-2">
            <TextReveal tag="span" animation={homeContent.animation} className="block">
              Four steps from brief to payout
            </TextReveal>
          </h2>
          <span className="home-accent-line block">
            <TextReveal tag="span" animation={homeContent.animation} className="block">
              Brief, match, 48-hour edit, and escrow-backed settlement.
            </TextReveal>
          </span>
        </div>

        {/* Scroll-drawn horizontal connecting line on desktop */}
        <div className="relative">
          <div
            aria-hidden="true"
            className="hidden lg:block absolute top-[52px] left-[8%] right-[8%] h-px bg-[rgba(247,243,236,0.12)] overflow-hidden"
          >
            <div
              className="h-full bg-[#B08968]"
              style={{
                width: isRevealed ? '100%' : '0%',
                transition: reducedMotion
                  ? 'none'
                  : 'width 1100ms cubic-bezier(0.22, 1, 0.36, 1) 150ms',
              }}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 items-stretch">
            {STEPS.map((step, i) => (
              <article
                key={step.num}
                className="relative flex flex-col items-center text-center px-5 py-8 border border-[rgba(247,243,236,0.12)] bg-[#141414]/60 rounded-sm"
                style={{
                  opacity: isRevealed ? 1 : 0,
                  transform: isRevealed ? 'translateY(0)' : 'translateY(18px)',
                  transition: reducedMotion
                    ? 'none'
                    : `opacity 700ms cubic-bezier(0.22, 1, 0.36, 1) ${i * 120}ms, transform 700ms cubic-bezier(0.22, 1, 0.36, 1) ${i * 120}ms`,
                }}
              >
                <div
                  className="w-14 h-14 rounded-full flex items-center justify-center mb-5 border border-[#B08968]/50 bg-[#0B0B0B] text-[#B08968] relative z-10"
                >
                  {step.icon}
                </div>

                <span
                  className="block mb-2"
                  style={{
                    fontFamily: 'var(--home-serif)',
                    fontStyle: 'italic',
                    fontSize: '2.25rem',
                    lineHeight: 1,
                    color: '#B08968',
                  }}
                >
                  {step.num}
                </span>

                <h3
                  className="mb-3 tracking-tight"
                  style={{
                    fontFamily: 'var(--home-serif)',
                    fontWeight: 500,
                    fontSize: '1.5rem',
                    lineHeight: 1.25,
                    color: '#F7F3EC',
                  }}
                >
                  {step.title}
                </h3>

                <p
                  className="leading-relaxed max-w-[30ch]"
                  style={{
                    fontFamily: 'var(--home-sans)',
                    fontWeight: 400,
                    fontSize: '1rem',
                    color: 'rgba(247, 243, 236, 0.72)',
                  }}
                >
                  {step.text}
                </p>
              </article>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-12 mt-14">
        <div
          className="flex flex-wrap justify-center gap-6 md:gap-10 border-t border-[#F7F3EC]/12 pt-8 pb-4"
          style={{
            fontFamily: 'var(--home-sans)',
            fontSize: '0.875rem',
            textTransform: 'uppercase',
            letterSpacing: '0.22em',
            fontWeight: 400,
            color: 'rgba(247, 243, 236, 0.85)',
            textAlign: 'center',
          }}
        >
          {TRUST_CLAIMS.map((claim) => (
            <span key={claim}>{claim}</span>
          ))}
        </div>
      </div>
    </section>
  );
}
