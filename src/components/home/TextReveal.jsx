'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * TextReveal — Home-only reveal component.
 * Splits children into words (default) or lines and reveals them with a
 * translateY animation as they scroll into view.
 *
 * Visibility contract (never leave text hidden):
 *   - Default CSS state is `visibility: visible`.
 *   - JS adds `.will-reveal` → `visibility: hidden` only while waiting to reveal.
 *   - On reveal, `.will-reveal` is removed → text becomes visible and fills animate in.
 *   - Safety net: force-reveal after 1.5s so text is never permanently hidden if JS/observer fails.
 *
 * @param {string} children      Plain text to reveal.
 * @param {'words'|'lines'} mode Split into words or lines.
 * @param {string} tag           Wrapper element tag.
 * @param {string} className     Extra classes on the wrapper.
 * @param {object} animation     { revealDistance, duration, stagger, textLoadMode }
 */
export default function TextReveal({
  children,
  mode = 'words',
  tag = 'div',
  className = '',
  animation = { revealDistance: 24, duration: 800, stagger: 120 },
}) {
  const Tag = tag;
  const ref = useRef(null);
  const [revealed, setRevealed] = useState(false);
  const [willReveal, setWillReveal] = useState(true); // hidden until JS takes control
  const [reducedMotion, setReducedMotion] = useState(
    typeof window === 'undefined' ? false : window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const reveal = () => {
    setRevealed(true);
    setWillReveal(false);
  };

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Safety net: force-reveal after 1.5s so text is never permanently hidden.
    const safetyTimer = setTimeout(reveal, 1500);

    // If already in viewport on mount, reveal immediately (no scroll needed).
    const rect = el.getBoundingClientRect();
    const alreadyVisible =
      rect.top < window.innerHeight &&
      rect.bottom > 0 &&
      rect.left < window.innerWidth &&
      rect.right > 0;

    if (reducedMotion || alreadyVisible) {
      // Defer to next tick to avoid synchronous setState in effect body.
      setTimeout(reveal, 0);
      return () => clearTimeout(safetyTimer);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          reveal();
          observer.unobserve(el);
        }
      },
      { threshold: 0.01, rootMargin: '0px 0px -8% 0px' }
    );
    observer.observe(el);

    return () => {
      clearTimeout(safetyTimer);
      observer.disconnect();
    };
  }, [reducedMotion]);

  const parts = mode === 'lines' ? String(children).split(/\n/) : String(children).split(/(\s+)/);

  return (
    <Tag
      ref={ref}
      className={`home-text-reveal ${willReveal ? 'will-reveal' : ''} ${className}`.trim()}
      style={{
        '--tr-distance': `${animation.revealDistance ?? 24}px`,
        '--tr-duration': `${animation.duration ?? 800}ms`,
        display: 'block',
        minHeight: '1px',
      }}
    >
      {parts.map((part, i) => {
        const isSpace = /^\s+$/.test(part);
        if (isSpace) {
          return <span key={i} className="home-text-reveal-space" aria-hidden="true">
            {part}
          </span>;
        }
        const delay = reducedMotion || revealed ? 0 : i * (animation.stagger ?? 120);
        return (
          <span key={i} className="home-text-reveal-word">
            <span
              className="home-text-reveal-fill"
              style={{
                transitionDelay: `${delay}ms`,
              }}
            >
              {part}
            </span>
          </span>
        );
      })}
    </Tag>
  );
}
