'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

import homeContent from '@/data/homeContent';

const { hero } = homeContent;

const FILM_GRAIN =
  'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noise%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.7%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noise)%22 opacity=%220.5%22/%3E%3C/svg%3E")';

export default function HomeHero() {
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [revealed, setRevealed] = useState(reducedMotion);
  const [accentIndex, setAccentIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      const t = setTimeout(() => setRevealed(true), 0);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setRevealed(true), 400);
    return () => clearTimeout(t);
  }, [reducedMotion]);

  // Typewriter swap on the hero accent word — 3s per word; always fully opaque
  useEffect(() => {
    if (reducedMotion || paused || !hero.accentPhrases || hero.accentPhrases.length < 2) return;
    const t = setInterval(() => setAccentIndex((i) => (i + 1) % hero.accentPhrases.length), 3000);
    return () => clearInterval(t);
  }, [reducedMotion, paused]);

  const togglePause = () => setPaused((prev) => !prev);

  const eyebrowStyle = {
    fontFamily: "var(--home-sans)",
    fontWeight: 400,
    fontSize: 'clamp(0.875rem, 1.2vw, 1.125rem)',
    lineHeight: 1.2,
    letterSpacing: '0.3em',
    textTransform: 'uppercase',
    color: '#F6F3EE',
    margin: 0,
  };

  const headlineStyle = {
    fontFamily: "var(--home-sans)",
    fontWeight: 300,
    fontSize: 'clamp(4rem, 13vw, 13rem)',
    lineHeight: 0.95,
    margin: 0,
    textAlign: 'center',
    maxWidth: '80vw',
  };

  const accentStyle = {
    fontFamily: "var(--home-serif)",
    fontStyle: 'italic',
    fontWeight: 300,
    fontSize: 'clamp(4rem, 13vw, 13rem)',
    lineHeight: 0.95,
    color: '#B08968',
    opacity: 1,
    minWidth: '10ch',
    minHeight: '1.1em',
    whiteSpace: 'nowrap',
    display: 'inline-block',
    marginLeft: '0.25em',
  };

  const subtextStyle = {
    fontFamily: "var(--home-sans)",
    fontWeight: 400,
    fontSize: 'clamp(1.125rem, 1.6vw, 1.5rem)',
    lineHeight: 1.6,
    color: 'rgba(246, 243, 238, 0.90)',
    margin: 0,
    maxWidth: '52ch',
  };

  return (
    <section className="relative min-h-[100svh] w-full overflow-hidden flex flex-col items-center justify-center">

      <div className="absolute inset-0 z-0">
        <div className="home-ken-burns">
          {hero.video ? (
            <video
              className="absolute inset-0 w-full h-full object-cover"
              autoPlay={!reducedMotion}
              loop
              muted
              playsInline
              preload="none"
              poster={hero.poster}
              aria-hidden="true"
            >
              <source src={hero.video} type="video/mp4" />
            </video>
          ) : (
            <img
              src={hero.poster}
              alt=""
              loading="eager"
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover"
              width={1600}
              height={900}
              aria-hidden="true"
            />
          )}
        </div>
        <div
          className="absolute inset-0 z-0"
          style={{
            backgroundImage:
              'linear-gradient(to bottom, rgba(11,11,12,0.35) 0%, rgba(11,11,12,0.65) 100%)',
          }}
        />
        <div
          className="absolute inset-0 opacity-30 pointer-events-none"
          style={{ backgroundImage: FILM_GRAIN }}
        />
      </div>

      <div
        className="relative z-10 flex flex-col items-center justify-center gap-6 text-center px-6"
        style={{ opacity: revealed ? 1 : 0, transition: 'opacity 800ms ease' }}
      >
        <span style={eyebrowStyle}>{hero.eyebrow}</span>

        <h1 style={headlineStyle} className="home-hero-headline">
          {hero.headlineLine1}{' '}
          <span className="home-hero-accent" style={accentStyle}>
            {hero.accentPhrases[accentIndex] || 'CRAFT.'}
          </span>
        </h1>

        <p className="home-body" style={subtextStyle}>
          {hero.subtext}
        </p>

        <Link href={hero.cta.to} className="home-hero-cta">
          <span className="home-link-dash">—</span>{' '}
          {hero.cta.label}
        </Link>
        {hero.ctaSecondary && (
          <Link href={hero.ctaSecondary.to} className="home-hero-cta home-hero-cta--secondary">
            {hero.ctaSecondary.label}
          </Link>
        )}
      </div>

      <div className="home-scroll-indicator" aria-label="Scroll down" />
      <button
        type="button"
        onClick={togglePause}
        aria-label={paused ? 'Resume typewriter' : 'Pause typewriter'}
        className="home-hero-pause"
        style={{ position: 'absolute', bottom: 24, right: 24 }}
      >
        {paused ? 'Resume' : 'Pause'}
      </button>
    </section>
  );
}
