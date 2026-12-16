'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

import { getHome, getCampaigns, getBrands } from '@/lib/data';
import { formatINRCompact } from '@/lib/format';
import homeContent from '@/data/homeContent';
import TextReveal from './TextReveal';

const { intro } = homeContent;

export default function HomeIntro() {
  const ref = useRef(null);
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
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.01, rootMargin: '0px 0px -8% 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const home = getHome();
  const valueProps = home.valueProps;
  const brandsById = new Map(getBrands().map((brand) => [brand.id, brand]));
  const featured = getCampaigns()
    .filter((campaign) => campaign.status === 'open')
    .slice(0, 3);

  return (
    <section
      id="vault"
      ref={ref}
      className={`home-section home-intro relative ${visible || reducedMotion ? 'visible' : ''}`}
      style={{
        backgroundColor: 'var(--home-bg)',
        color: 'var(--home-text)',
        minHeight: 'auto',
      }}
    >
      <div className="max-w-[1200px] mx-auto px-6">
        {/* Section header */}
        <div className="flex flex-col items-center gap-4 mb-16 text-center">
          <TextReveal tag="span" animation={homeContent.animation}>
            {intro.eyebrow}
          </TextReveal>
          <TextReveal
            tag="h2"
            className="home-section-headline mb-3"
            animation={homeContent.animation}
          >
            {intro.title}
          </TextReveal>
          <span className="home-accent-line mb-10 block">
            <TextReveal tag="span" animation={homeContent.animation}>
              {intro.accent}
            </TextReveal>
          </span>
        </div>

        {/* Three big value-prop cards: one row on desktop (1024px+), stacked below.
             Equal-height stretch cards, each revealing with a 100ms stagger. */}
        <div className="home-big-blocks grid grid-cols-1 gap-8 items-stretch mb-16 lg:grid-cols-3">
          {valueProps.map((prop, index) => (
            <article
              key={prop.title}
              className="home-big-card"
              style={{ transitionDelay: `${index * 100}ms` }}
            >
              <span className="home-big-card-number">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3 className="home-big-card-title">{prop.title}</h3>
              <p className="home-big-card-body">{prop.description}</p>
            </article>
          ))}
        </div>

        {/* "Discover more" link: right-aligned on desktop, centered on mobile. */}
        <div className="flex justify-end lg:justify-center mb-16">
          <Link href={intro.cta.to} className="home-link inline-block">
            <span className="home-link-dash">—</span> {intro.cta.label}
          </Link>
        </div>

        {/* Campaign cards: responsive grid (3 desktop, 2 tablet, 1 mobile) inside the
             same full-width container so they are never clipped at the right edge. */}
        <div className="home-campaign-grid grid gap-8 lg:grid-cols-3 md:grid-cols-2">
          {featured.map((campaign) => {
            const brand = brandsById.get(campaign.brandId);
            return (
              <article key={campaign.id} className="home-campaign-card">
                <Link
                  href="/campaigns"
                  className="home-campaign-link"
                  aria-label={`View the ${brand?.companyName ?? 'brand'} campaign`}
                >
                  <h3 className="home-campaign-brand">{brand?.companyName}</h3>
                  <p className="home-campaign-niche">{campaign.niche}</p>
                  <p className="home-campaign-city">{brand?.city}</p>
                  <p className="home-campaign-budget">{formatINRCompact(campaign.budgetInr)}</p>
                </Link>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}