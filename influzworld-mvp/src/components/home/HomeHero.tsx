'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';

import { getHome } from '@/lib/data';
import type { Hero } from '@/types/home';

const ROTATE_INTERVAL_MS = 3200;
const PAUSE_STORAGE_KEY = 'influzworld:hero-paused';
const NEXT_SECTION_ID = 'vault'; // HomeIntro section, the next section after the hero

const FILM_GRAIN =
  'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noise%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.7%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noise)%22 opacity=%220.5%22/%3E%3C/svg%3E")';

export default function HomeHero() {
  const home = getHome();
  const hero: Hero = home.hero;
  // Hero join button copy comes from the derived data layer (closing CTA),
  // so nothing here is hardcoded.
  const joinButton = home.closingCta.button; // { label: 'Join Influzworld', to: '/signup' }
  const discover = hero.cta;                 // { label: 'Discover briefs', to: '/campaigns' }
  const phrases = hero.accentPhrases;

  // Subscribes to external media/query state without setState inside an effect body.
  const reducedMotion = useSyncExternalStore(
    (onStoreChange) => {
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      mq.addEventListener('change', onStoreChange);
      return () => mq.removeEventListener('change', onStoreChange);
    },
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    () => false
  );

  const hidden = useSyncExternalStore(
    (onStoreChange) => {
      document.addEventListener('visibilitychange', onStoreChange);
      return () => document.removeEventListener('visibilitychange', onStoreChange);
    },
    () => document.visibilityState === 'hidden',
    () => false
  );

  const [hovered, setHovered] = useState(false);
  const [manualPaused, setManualPaused] = useState(() => {
    if (typeof window === 'undefined') return false;
    try {
      return sessionStorage.getItem(PAUSE_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [accentIndex, setAccentIndex] = useState(0);
  const [posterFailed, setPosterFailed] = useState(false);
  const [revealed, setRevealed] = useState(false);

  const posterRef = useRef<HTMLImageElement | null>(null);
  const heroRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const pointerRef = useRef({ x: 0, y: 0 });

  // True when rotation and background motion should freeze.
  const effectivePaused = manualPaused || reducedMotion || hidden || hovered;

  // --- rotate accent word every 3.2s unless effectively paused ---
  useEffect(() => {
    if (effectivePaused || !phrases || phrases.length < 2) return;
    const t = setInterval(
      () => setAccentIndex((i) => (i + 1) % phrases.length),
      ROTATE_INTERVAL_MS
    );
    return () => clearInterval(t);
  }, [effectivePaused, phrases]);

  // --- reveal the content stack after mount (immediate under reduced motion) ---
  useEffect(() => {
    const t = setTimeout(() => setRevealed(true), reducedMotion ? 0 : 400);
    return () => clearTimeout(t);
  }, [reducedMotion]);

  // --- slow mouse parallax on the poster, frozen while paused ---
  useEffect(() => {
    const img = posterRef.current;
    if (!img || reducedMotion) return;
    const onMove = (e: MouseEvent) => {
      pointerRef.current = {
        x: ((e.clientX / Math.max(window.innerWidth, 1)) - 0.5) * 24,
        y: ((e.clientY / Math.max(window.innerHeight, 1)) - 0.5) * 24,
      };
    };
    const loop = () => {
      if (!effectivePaused) {
        img.style.transform = `translate(${pointerRef.current.x}px, ${pointerRef.current.y}px)`;
        img.style.willChange = 'transform';
      }
      rafRef.current = requestAnimationFrame(loop);
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    rafRef.current = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener('mousemove', onMove);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (img) {
        img.style.transform = '';
        img.style.willChange = '';
      }
    };
  }, [effectivePaused, reducedMotion]);

  // --- hover (pointer) pause over the hero surface ---
  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    const onEnter = () => setHovered(true);
    const onLeave = () => setHovered(false);
    el.addEventListener('mouseenter', onEnter, { passive: true });
    el.addEventListener('mouseleave', onLeave, { passive: true });
    return () => {
      el.removeEventListener('mouseenter', onEnter);
      el.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  const togglePause = useCallback(() => {
    setManualPaused((prev) => {
      const next = !prev;
      try {
        sessionStorage.setItem(PAUSE_STORAGE_KEY, next ? '1' : '0');
      } catch {
        // sessionStorage unavailable — toggle still works.
      }
      return next;
    });
  }, []);

  const scrollToNext = useCallback(() => {
    const el = document.getElementById(NEXT_SECTION_ID);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const poster = hero.poster ? String(hero.poster) : undefined;

  return (
    <section ref={heroRef} className="home-hero" aria-label="Hero">
      <span id="hero-eyebrow" className="home-eyebrow" style={{ color: 'var(--home-text)' }}>
        {hero.eyebrow}
      </span>

      <div className={`home-hero-bg${effectivePaused ? ' home-hero--paused' : ''}`}>
        <div className="home-hero-ken">
          {poster ? (
            <Image
              ref={posterRef}
              src={poster}
              alt=""
              fill
              sizes="100vw"
              priority
              aria-hidden="true"
              className="home-hero-poster"
              onError={() => setPosterFailed(true)}
            />
          ) : null}
          {(posterFailed || !poster) && (
            <div className="home-hero-poster home-hero-poster--fallback" aria-hidden="true" />
          )}
        </div>
        <div className="home-hero-overlay" aria-hidden="true" />
        <div
          className="home-hero-grain"
          aria-hidden="true"
          style={{ backgroundImage: FILM_GRAIN }}
        />
      </div>

      <div
        className="home-hero-content"
        style={{ opacity: revealed ? 1 : 0, transition: 'opacity 700ms ease' }}
      >
        <h1 id="hero-heading" className="home-hero-headline" aria-labelledby="hero-eyebrow">
          {hero.headlineLine1}{' '}
          <span className="home-hero-accent-wrap" aria-live="polite">
            {phrases.map((phrase, i) => (
              <span
                key={phrase}
                className={`home-hero-accent${i === accentIndex ? ' home-hero-accent--show' : ' home-hero-accent--hide'}`}
                aria-hidden={i !== accentIndex}
              >
                {phrase}
              </span>
            ))}
          </span>
        </h1>

        <p className="home-body">{hero.subtext}</p>

        <div className="home-hero-actions">
          <Link
            href={joinButton.to}
            className="home-hero-join"
            aria-label={joinButton.label}
          >
            {joinButton.label}
            <svg
              aria-hidden="true"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </Link>

          <a
            href={discover.to}
            className="home-hero-discover"
          >
            {discover.label}
          </a>
        </div>
      </div>

      <button
        type="button"
        className="home-hero-pause"
        onClick={togglePause}
        aria-pressed={manualPaused}
        aria-label={manualPaused ? 'Resume word rotation' : 'Pause word rotation'}
      >
        {manualPaused ? 'Play' : 'Pause'}
      </button>

      <button
        type="button"
        className="home-hero-scroll"
        onClick={scrollToNext}
        aria-label="Scroll to next section"
      >
        Scroll
        <svg
          aria-hidden="true"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 19V5M5 12l7 7 7-7" />
        </svg>
      </button>
    </section>
  );
}