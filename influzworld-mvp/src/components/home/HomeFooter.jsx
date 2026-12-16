'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

import homeContent from '@/data/homeContent';
import { ComingSoonLink } from '@/components/shared/ComingSoon';
import NewsletterForm from './NewsletterForm';
import { SOCIAL_ICONS } from '@/components/shared/social-icons';

const { footer, newsletter } = homeContent;

// Routes and anchors that exist on the site. Anything else renders the shared
// "Coming soon" toast instead of navigating to a missing page (and 404ing).
const RESOLVABLE_ROUTES = new Set([
  '/',
  '/campaigns',
  '/creators',
  '/signup',
  '/login',
  '/profile',
  '/dashboard',
  '/assignments',
]);

function isResolvable(to) {
  if (to.startsWith('#')) return true; // on-page anchor (e.g. #journal)
  return RESOLVABLE_ROUTES.has(to);
}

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

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer
      id="footer"
      className={`home-section home-footer home-fade-section relative ${visible || reducedMotion ? 'visible' : ''}`}
      ref={containerRef}
      style={{
        borderTop: '1px solid var(--home-border)',
        paddingTop: 'var(--home-space-6)',
        paddingBottom: '40px',
      }}
    >
      <div className="max-w-[1100px] mx-auto px-6 md:px-12">
        {/* Centred brand wordmark, 64px+ above the column grid. */}
        <span
          className="home-footer-wordmark block text-center mb-8"
          aria-label="Influzworld wordmark"
        >
          Influzworld
        </span>

        {/* Newsletter block: centred above the link columns. */}
        <NewsletterForm
          headline={newsletter.headline}
          body={newsletter.body}
          buttonLabel={newsletter.button.label}
        />

        {/* Four link columns (two on mobile), centred on the same centre line. */}
        <div
          className={`home-footer-columns grid grid-cols-2 md:grid-cols-4 gap-8 mb-12 text-center`}
        >
          {footer.columns.map((col) => (
            <div key={col.heading} className="home-footer-column">
              <h3 className="home-footer-heading">{col.heading}</h3>
              {col.links.map((link) => {
                const resolvable = isResolvable(link.to);
                return resolvable ? (
                  <Link
                    key={link.label}
                    href={link.to}
                    className="home-footer-link"
                    aria-label={link.label}
                  >
                    {link.label}
                  </Link>
                ) : (
                  <ComingSoonLink
                    key={link.label}
                    className="home-footer-link"
                    message={`Coming soon: ${link.label}`}
                  >
                    {link.label}
                  </ComingSoonLink>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Bottom bar: divider, then copyright / back-to-top / made-in-India + icons. */}
      <div className="home-footer-bottom">
        <hr className="home-footer-divider" aria-hidden="true" />
        <div className="mx-auto max-w-[1100px] px-6 md:px-12 home-footer-bottom-content">
          <p className="home-footer-copyright">{footer.copyright}</p>
          <button
            type="button"
            className="home-footer-back-to-top"
            onClick={scrollToTop}
            aria-label="Back to top"
          >
            Back to top
          </button>
          <div className="home-footer-made flex items-center gap-3">
            <span className="home-footer-made-text">Made in India</span>
            {SOCIAL_ICONS.map((icon) => (
              <button
                key={icon.name}
                type="button"
                className="home-footer-social"
                aria-label={icon.ariaLabel}
              >
                {icon.svg}
              </button>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
