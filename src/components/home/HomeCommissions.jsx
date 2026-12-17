'use client';

import Link from 'next/link';

import homeContent from '@/data/homeContent';
import TextReveal from './TextReveal';

const { commissions } = homeContent;

export default function HomeCommissions() {
  return (
    <section id="commissions" className="home-section" style={{ backgroundColor: 'var(--home-bg-surface)' }}>
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="flex flex-col items-center gap-3 mb-12 text-center">
          <TextReveal tag="span" animation={homeContent.animation}>
            Open commissions
          </TextReveal>
          <h2 className="home-section-headline mb-3">
            <TextReveal tag="span" animation={homeContent.animation}>
              {commissions.title}
            </TextReveal>
          </h2>
          <span className="home-accent-line block">
            <TextReveal tag="span" animation={homeContent.animation}>
              {commissions.accent}
            </TextReveal>
          </span>
        </div>

        <div className="home-commissions-grid">
          {commissions.items.map((item) => (
            <article key={item.id} className="home-commission-card">
              <div className="home-commission-img">
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  decoding="async"
                  width={900}
                  height={600}
                  onError={(e) => {
                    e.target.onError = null;
                    e.target.src = '/home/placeholder.webp';
                  }}
                />
                {/* Dark gradient strip at bottom of image with category chip */}
                <div className="home-commission-tag-strip">
                  <span className="home-commission-tag">{item.category}</span>
                </div>
              </div>
              <div className="home-commission-body">
                <h3 className="home-commission-title">
                  <TextReveal tag="span" animation={homeContent.animation}>
                    {item.title}
                  </TextReveal>
                </h3>
                <div className="home-commission-meta">
                  <span className="home-commission-meta-line">
                    <span aria-hidden="true">₹</span> Budget{' '}
                    <span className="font-medium" style={{ color: '#F6F3EE' }}>
                      {item.budget}
                    </span>
                  </span>
                  <span className="home-commission-meta-line">{item.due}</span>
                </div>
                <Link href={item.to} className="home-link inline-block">
                  <span className="home-link-dash">—</span> View brief
                </Link>
              </div>
            </article>
          ))}
        </div>

        <p className="mt-8 md:mt-32 text-center">
          <Link href={commissions.viewAll.to} className="home-link">
            <span className="home-link-dash">—</span> {commissions.viewAll.label}
          </Link>
        </p>
      </div>
    </section>
  );
}
