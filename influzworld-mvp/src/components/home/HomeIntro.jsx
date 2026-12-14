'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

import homeContent from '@/data/homeContent';
import TextReveal from './TextReveal';

const { intro } = homeContent;

const STATUS_COLOR = {
  reviewed: { bg: 'rgba(176, 137, 104, 0.15)', border: 'rgba(176, 137, 104, 0.45)', text: '#B08968' },
  pending: { bg: 'rgba(245, 158, 11, 0.15)', border: 'rgba(245, 158, 11, 0.45)', text: '#F59E0B' },
  approved: { bg: 'rgba(16, 185, 129, 0.15)', border: 'rgba(16, 185, 129, 0.45)', text: '#10B981' },
};

export default function HomeIntro() {
  const ref = useRef(null);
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
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.01, rootMargin: '0px 0px -8% 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleImgError = (e) => {
    e.target.onError = null;
    e.target.src = '/home/placeholder.webp';
  };

  return (
    <section
      id="vault"
      ref={ref}
      className="home-section home-intro relative"
      style={{
        backgroundColor: 'var(--home-bg)',
        color: 'var(--home-text)',
        minHeight: 'auto',
      }}
    >
      <div className="max-w-6xl mx-auto px-6 md:px-12" style={{ maxWidth: '1280px' }}>
        {/* Two-column grid: 1.1fr content / 0.9fr timeline, vertically centered, gap 64px */}
        <div
          className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] items-center gap-16 lg:gap-64"
          style={{ maxWidth: '1280px', margin: '0 auto' }}
        >
          {/* Left column (1.1fr): copy + points + layered images */}
          <div className="flex flex-col gap-8">
            <div>
              <TextReveal tag="span" animation={homeContent.animation}>
                {intro.eyebrow}
              </TextReveal>
              <TextReveal
                tag="h2"
                className="home-section-headline mb-3"
                animation={homeContent.animation}
              >
                {intro.title}
              </TextReveal>
              <span className="home-accent-line mb-6 block">
                <TextReveal tag="span" animation={homeContent.animation}>
                  {intro.accent}
                </TextReveal>
              </span>
            </div>

            <ul className="space-y-6">
              {intro.points.map((point, i) => (
                <li key={i} className="flex items-start gap-4">
                  <span
                    className="flex-shrink-0 mt-0.5 block w-2 h-2 rounded-full"
                    style={{ backgroundColor: 'var(--home-accent)' }}
                  />
                  <p className="home-body leading-relaxed">
                    <TextReveal tag="span" animation={homeContent.animation}>
                      {point}
                    </TextReveal>
                  </p>
                </li>
              ))}
            </ul>

            <Link href={intro.cta.to} className="home-link inline-block">
              <span className="home-link-dash">—</span> {intro.cta.label}
            </Link>

            {/* Layered images: in-flow, not absolutely positioned outside the section */}
            <div className="mt-8 flex flex-col items-center gap-4">
              <div className="relative w-full max-w-md">
                {intro.images.map((img, i) => (
                  <img
                    key={i}
                    src={img.src}
                    alt={img.alt}
                    loading="lazy"
                    decoding="async"
                    onError={handleImgError}
                    width={420}
                    height={280}
                    className="rounded-sm border border-[#B08968]/30"
                    style={{
                      transform: i === 0 ? 'rotate(-2deg)' : 'rotate(2deg)',
                      position: i === 0 ? 'relative' : 'absolute',
                      top: i === 0 ? 0 : '32px',
                      left: i === 0 ? 0 : '32px',
                      zIndex: i === 0 ? 2 : 1,
                      opacity: visible || reducedMotion ? 1 : 0,
                      transition: 'opacity 800ms var(--home-ease)',
                      transitionDelay: i === 1 ? '200ms' : '0ms',
                    }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Right column (0.9fr): review timeline card */}
          <div className="flex flex-col items-center gap-4 max-w-[520px] mx-auto">
            <div
              className="relative flex flex-col gap-4 rounded-xl border border-white/10 bg-[#0B0B0C]/40 backdrop-blur-sm p-6 md:p-8 min-w-[480px]"
              style={{
                opacity: visible || reducedMotion ? 1 : 0,
                transform: `translateY(${reducedMotion ? 0 : 24}px)`,
                transition: 'opacity 800ms var(--home-ease), transform 800ms var(--home-ease)',
              }}
            >
              {/* Faux video frame with timestamp marker */}
              <div className="relative aspect-video w-full rounded-lg overflow-hidden bg-[#0B0B0C]">
                <img
                  src="/home/film-crew.webp"
                  alt="Vault preview frame"
                  loading="lazy"
                  decoding="async"
                  onError={handleImgError}
                  width={900}
                  height={600}
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-[#0B0B0C]/40 flex items-center justify-center">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#F6F3EE" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="opacity-90">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </div>
                <div className="absolute bottom-4 right-4 flex items-center gap-2 px-3 py-1.5 rounded-md" style={{ background: 'rgba(11, 11, 12, 0.8)', border: '1px solid rgba(246, 243, 238, 0.25)' }}>
                  <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: '#B08968' }} />
                  <span className="text-[10px] font-semibold home-small uppercase tracking-wider" style={{ color: '#F6F3EE' }}>
                    14:32 · रिव्यू
                  </span>
                </div>
              </div>
              <h3 className="text-xs uppercase tracking-[0.15em] font-semibold mb-2 home-small">
                Review timeline · रिव्यू टाइमलाइन
              </h3>
              <div className="relative pl-4 space-y-6">
                <div className="absolute left-0 top-0 bottom-0 w-[1px] bg-[#F6F3EE]/30" />
                {intro.timeline.map((proj) => {
                  const status = STATUS_COLOR[proj.status] || STATUS_COLOR.reviewed;
                  return (
                    <div key={proj.name} className="flex gap-3 relative">
                      <div
                        className="w-2.5 h-2.5 rounded-full border-2 z-10"
                        style={{
                          borderColor:
                            proj.status === 'approved'
                              ? status.border
                            : proj.status === 'reviewed'
                              ? status.border
                              : '#F6F3EE/40',
                          backgroundColor:
                            proj.status === 'approved'
                              ? status.text
                            : proj.status === 'reviewed'
                              ? 'transparent'
                              : '#0B0B0C',
                        }}
                      />
                      <div className="flex-1 bg-[#F6F3EE]/5 p-3 rounded-sm border border-[#F6F3EE]/10">
                        <div className="flex justify-between items-baseline mb-1">
                          <span className="text-sm font-medium text-[#F6F3EE]" style={{ fontFamily: 'var(--home-sans)' }}>
                            {proj.name}
                          </span>
                          <span className="text-[10px] uppercase tracking-wider text-[#F6F3EE]/50 home-small" style={{ fontFamily: 'var(--home-sans)' }}>
                            {proj.time}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-xs text-[#F6F3EE]/60 home-small">{proj.client}</span>
                          <span
                            className="text-[10px] font-medium uppercase tracking-wider px-2 py-0.5 rounded border"
                            style={{
                              color: status.text,
                              borderColor: status.border,
                              backgroundColor: status.bg,
                            }}
                          >
                            {proj.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
