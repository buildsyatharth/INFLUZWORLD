'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

import homeContent from '@/data/homeContent';

const { footer } = homeContent;

export default function HomeFooter() {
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

  return (
    <footer
      id="footer"
      className={`home-section home-footer home-fade-section ${visible ? 'visible' : ''}`}
      ref={containerRef}
      style={{
        borderTop: '1px solid var(--home-accent)',
        paddingTop: 'var(--home-space-6)',
        paddingBottom: '32px',
      }}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <span className="home-footer-wordmark block text-center mb-3" aria-label="Influzworld wordmark">
          Influzworld
        </span>
        <p className="home-footer-newsletter text-center mb-10 home-small">
          {footer.tagline}
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
          {footer.columns.map((col) => (
            <div key={col.heading}>
              <h3 className="home-footer-heading">{col.heading}</h3>
              {col.links.map((link) => (
                <Link
                  key={link.label}
                  href={link.to}
                  className="home-footer-link"
                  aria-label={link.label}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          ))}
        </div>
        <p className="home-footer-copy text-center">
          {footer.copyright}
        </p>
      </div>
    </footer>
  );
}
