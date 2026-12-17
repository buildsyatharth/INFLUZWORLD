'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

import homeContent from '@/data/homeContent';
import { JoinButton } from '@/components/shared/JoinButton';

const { cta } = homeContent;

export default function HomeCTA() {
  const containerRef = useRef(null);
  const [isReducedMotion, setIsReducedMotion] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [visible, setVisible] = useState(false);
  const [posterFailed, setPosterFailed] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setIsReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Scroll-reveal with a 1.5s safety net so the section is never left stuck
  // at opacity 0 when the observer never fires before the user scrolls.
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

    if (isReducedMotion || alreadyVisible) {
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
  }, [isReducedMotion]);

  return (
    <section
      id="join"
      className={`home-section home-cta-full home-fade-section relative min-h-[70svh] ${visible || isReducedMotion ? 'visible' : ''}`}
      ref={containerRef}
      style={{ padding: 0 }}
    >
      <div className="absolute inset-0 w-full h-full -z-10">
        {!posterFailed ? (
          <Image
            src={cta.bg}
            alt=""
            fill
            sizes="100vw"
            loading="lazy"
            className="object-cover"
            aria-hidden="true"
            onError={() => setPosterFailed(true)}
          />
        ) : (
          <div className="absolute inset-0 bg-[#0B0B0C]" aria-hidden="true" />
        )}
        <div
          className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/55 to-black/70"
          aria-hidden="true"
        />
      </div>
      <div className="relative z-10 flex flex-col items-center justify-center h-full w-full px-6 md:px-12 text-center">
        <p className="home-cta-eyebrow relative z-10 mb-2">{cta.eyebrow}</p>
        <h2 className="home-cta-headline relative z-10 mb-4">{cta.title}</h2>
        <p className="home-cta-support relative z-10 mb-8" style={{ maxWidth: '55ch' }}>
          {cta.accent}
        </p>
        <JoinButton
          label={cta.button.label}
          to={cta.button.to}
          textIndent="0.2em"
          variant="filled"
          className="home-cta-button min-h-[52px] mb-6"
          aria-label="Begin your story — join Influzworld"
        />
        <Link
          href="/campaigns"
          className="home-cta-browse relative z-10"
        >
          Browse campaigns
        </Link>
      </div>
    </section>
  );
}
