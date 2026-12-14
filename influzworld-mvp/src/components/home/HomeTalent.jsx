'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';

import homeContent from '@/data/homeContent';
import TextReveal from './TextReveal';

const { talent } = homeContent;

export default function HomeTalent() {
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const containerRef = useRef(null);

  const handleImgError = (e) => {
    e.target.onError = null;
    e.target.src = '/home/placeholder.webp';
  };

  const scrollBy = useCallback((delta) => {
    const el = containerRef.current;
    if (!el) return;
    el.scrollBy({ left: delta, behavior: 'smooth' });
  }, []);

  const handleWheel = useCallback((e) => {
    if (e.deltaY === 0) return;
    e.preventDefault();
    const el = containerRef.current;
    if (!el) return;
    el.scrollBy({ left: e.deltaY * 2, behavior: 'smooth' });
  }, []);

  const startX = useRef(0);
  const scrollLeftStart = useRef(0);
  const isDragging = useRef(false);

  const onMouseDown = useCallback((e) => {
    isDragging.current = true;
    startX.current = e.pageX;
    scrollLeftStart.current = containerRef.current?.scrollLeft ?? 0;
    containerRef.current?.classList.add('talent-dragging');
  }, []);

  const onMouseMove = useCallback((e) => {
    if (!isDragging.current) return;
    const el = containerRef.current;
    if (!el) return;
    const x = e.pageX;
    const walk = (x - startX.current) * 1.5;
    el.scrollLeft = scrollLeftStart.current - walk;
  }, []);

  const onMouseUp = useCallback(() => {
    isDragging.current = false;
    containerRef.current?.classList.remove('talent-dragging');
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, [onMouseMove, onMouseUp]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const cw = el.clientWidth;
      const sw = el.scrollWidth;
      setCanScrollRight(el.scrollLeft + cw < sw - 2);
    };
    update();
    el.addEventListener('scroll', update);
    return () => el.removeEventListener('scroll', update);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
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
      id="talent"
      className={`home-section home-fade-section relative ${visible || reducedMotion ? 'visible' : ''}`}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="flex flex-col items-center gap-3 mb-10 text-center">
          <TextReveal tag="span" animation={homeContent.animation}>
            Talent
          </TextReveal>
          <h2 className="home-section-headline mb-3">
            <TextReveal tag="span" animation={homeContent.animation}>
              {talent.title}
            </TextReveal>
          </h2>
          <span className="home-accent-line block">
            <TextReveal tag="span" animation={homeContent.animation}>
              {talent.accent}
            </TextReveal>
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => scrollBy(-320)}
            aria-label="Scroll talent left"
            className="talent-arrow w-[44px] h-[44px] rounded-sm flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 transition-colors hover:bg-white/5"
            style={{
              borderColor: 'var(--home-border)',
              backgroundColor: 'transparent',
              color: 'var(--home-text)',
              outlineColor: '#B08968',
            }}
            disabled
          >
            ‹
          </button>

          <div
            ref={containerRef}
            onWheel={handleWheel}
            onMouseDown={onMouseDown}
            className="talent-scroll-row"
          >
            {talent.items.map((person) => (
              <Link
                key={person.id}
                href={person.to}
                className="flex-shrink-0 snap-start talent-card-link"
                aria-label={`View ${person.name}, ${person.category}`}
                style={{ textDecoration: 'none' }}
              >
                <div className="relative w-full h-full overflow-hidden rounded-sm">
                  <img
                    src={person.image}
                    alt={`${person.name}, ${person.category} from ${person.city}`}
                    loading="lazy"
                    decoding="async"
                    onError={handleImgError}
                    width={600}
                    height={800}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-transparent to-[#0B0B0C]/85" />
                  <div className="absolute inset-0 p-5 pt-4 pb-6 flex flex-col justify-end">
                    <span
                      className="talent-card-category block text-[10px] uppercase tracking-wider font-semibold"
                      style={{ letterSpacing: '0.18em', color: '#B08968' }}
                    >
                      {person.category}
                    </span>
                    <span
                      className="talent-card-name block mt-1.5"
                      style={{
                        fontFamily: 'var(--home-serif)',
                        fontStyle: 'italic',
                        fontWeight: 300,
                        fontSize: '1.5rem',
                        lineHeight: 1.2,
                        color: '#F6F3EE',
                      }}
                    >
                      {person.name}
                    </span>
                    <p
                      className="talent-card-specialty mt-1"
                      style={{
                        fontSize: '1rem',
                        lineHeight: 1.45,
                        color: 'rgba(246, 243, 238, 0.90)',
                      }}
                    >
                      {person.city} · {person.specialty}
                    </p>
                  </div>
                </div>
                <span className="talent-card-view home-link mt-3 inline-block text-xs" style={{ color: '#B08968' }}>
                  <span className="home-link-dash">—</span> View
                </span>
              </Link>
            ))}
          </div>

          <button
            type="button"
            onClick={() => scrollBy(320)}
            aria-label="Scroll talent right"
            className="talent-arrow w-[44px] h-[44px] rounded-sm flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 transition-colors hover:bg-white/5"
            style={{
              borderColor: 'var(--home-border)',
              backgroundColor: 'transparent',
              color: 'var(--home-text)',
              outlineColor: '#B08968',
            }}
            disabled={!canScrollRight}
          >
            ›
          </button>
        </div>
      </div>
    </section>
  );
}
