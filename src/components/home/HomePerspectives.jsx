'use client';

import homeContent from '@/data/homeContent';
import TextReveal from './TextReveal';

const { perspectives } = homeContent;

const PillarIcons = {
  brief: (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="14" height="16" rx="1" />
      <path d="M9 10h4M9 14h4" />
    </svg>
  ),
  vault: (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="10" r="6" />
      <path d="M10 20v-2a4 4 0 0 1 4-4h0a4 4 0 0 1 4 4v2" />
    </svg>
  ),
  review: (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  ),
};

export default function HomePerspectives() {
  return (
    <section id="perspectives" className="home-section">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="home-perspectives-header">
          <h2 className="home-section-headline mb-3">
            <TextReveal tag="span" animation={homeContent.animation}>
              {perspectives.title}
            </TextReveal>
          </h2>
          <span className="home-accent-line block mb-0">
            <TextReveal tag="span" animation={homeContent.animation}>
              {perspectives.accent}
            </TextReveal>
          </span>
        </div>

        <p className="home-pull-quote">
          <span className="home-pull-quote-mark">“</span>
          <TextReveal tag="span" animation={homeContent.animation}>
            {perspectives.quote}
          </TextReveal>
        </p>
        <hr className="home-bronze-divider" aria-hidden="true" />

        <div className="home-pillars">
          {perspectives.pillars.map((pillar) => (
            <div key={pillar.title} className="home-pillar">
              <span className="home-pillar-icon">{PillarIcons[pillar.icon]}</span>
              <h3 className="home-pillar-title">
                <TextReveal tag="span" animation={homeContent.animation}>
                  {pillar.title}
                </TextReveal>
              </h3>
              <p className="home-pillar-text">
                <TextReveal tag="span" animation={homeContent.animation}>
                  {pillar.text}
                </TextReveal>
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
