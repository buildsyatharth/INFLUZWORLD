'use client';

import { useEffect, useRef, useState } from 'react';
import { JoinButton } from '@/components/shared/JoinButton';

import homeContent from '@/data/homeContent';

const { cta } = homeContent;

export default function HomeCTA() {
  const containerRef = useRef(null);
  const [isReducedMotion, setIsReducedMotion] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [visible, setVisible] = useState(false);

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
      className={`home-section home-cta-full home-fade-section relative ${visible || isReducedMotion ? 'visible' : ''}`}
      ref={containerRef}
      style={{ minHeight: '70vh', padding: 0 }}
    >
      <div className="absolute inset-0 w-full h-full">
        <img
          src={cta.bg}
          alt=""
          loading="lazy"
          decoding="async"
          width="1600"
          height="900"
          className="w-full h-full object-cover -z-10"
          aria-hidden="true"
          onError={(e) => {
            e.target.onError = null;
            e.target.src = '/home/placeholder.webp';
          }}
        />
        <div className="absolute inset-0 bg-[#0B0B0C]/55 -z-10" />
      </div>
      <div className="relative z-10 flex flex-col items-center justify-center h-full px-6 md:px-12 text-center">
        <p className="home-cta-copy relative z-10">
          {cta.title}
        </p>
        <p className="home-body text-center mx-auto relative z-10 mt-4" style={{ maxWidth: '55ch' }}>
          {cta.accent}
        </p>
        <JoinButton
          label={cta.button.label}
          to={cta.button.to}
          textIndent="0.2em"
          className="home-cta-button relative z-10 mt-10"
          aria-label={`Begin your story — join Influzworld`}
        />
      </div>
    </section>
  );
}
