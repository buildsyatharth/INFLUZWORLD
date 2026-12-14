'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

import homeContent from '@/data/homeContent';

const { footer } = homeContent;

export default function HomeFooter() {
  const containerRef = useRef(null);
  const [visible, setVisible] = useState(false);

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
