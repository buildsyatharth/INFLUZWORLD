'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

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

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setVisible(true);
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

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
        <Link
          href={cta.button.to}
          className="home-cta-button relative z-10 mt-10 inline-block"
          aria-label={`Begin your story — join Influzworld`}
        >
          {cta.button.label}
        </Link>
      </div>
    </section>
  );
}
