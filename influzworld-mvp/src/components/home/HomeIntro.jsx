'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

import { getHome, getCampaigns, getBrands } from '@/lib/data';
import { formatINRCompact } from '@/lib/format';
import homeContent from '@/data/homeContent';
import TextReveal from './TextReveal';
import HomeReviewTimeline from './HomeReviewTimeline';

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
    .slice(0, 2);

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
      <div className="max-w-6xl mx-auto px-6 md:px-12" style={{ maxWidth: '1280px' }}>
        {/* Two-column grid: 1.1fr content / 0.9fr review timeline, vertically centered, gap 64px */}
        <div
          className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] items-center gap-16 lg:gap-64"
          style={{ maxWidth: '1280px', margin: '0 auto' }}
        >
          {/* Left column (1.1fr): copy + value-prop rows + campaign cards */}
          <div className="flex flex-col gap-8">
            <div>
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
              <span className="home-accent-line mb-6 block">
                <TextReveal tag="span" animation={homeContent.animation}>
                  {intro.accent}
                </TextReveal>
              </span>
            </div>

            {/* Value-prop rows derived from home.json via getHome() */}
            <ul className="space-y-5" role="list">
              {valueProps.map((prop, index) => (
                <li key={prop.title} className="home-value-row">
                  <span className="home-value-row-number">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <h3 className="home-value-row-title">{prop.title}</h3>
                  <p className="home-value-row-body">{prop.description}</p>
                </li>
              ))}
            </ul>

            <Link href={intro.cta.to} className="home-link inline-block">
              <span className="home-link-dash">—</span> {intro.cta.label}
            </Link>

            {/* Campaign cards derived from getCampaigns() + brands (brand, niche, city, ₹ budget) */}
            <div className="home-campaign-pair" style={{ minHeight: '220px' }}>
              {featured.map((campaign, i) => {
                const brand = brandsById.get(campaign.brandId);
                return (
                  <article
                    key={campaign.id}
                    className={`home-campaign-card ${i === 0 ? 'home-campaign-card--one' : 'home-campaign-card--two'}`}
                    style={{
                      top: i === 0 ? 0 : '34px',
                      left: i === 0 ? 0 : '34px',
                      transform: i === 0 ? 'rotate(-2deg)' : 'rotate(2deg)',
                      zIndex: i === 0 ? 2 : 1,
                    }}
                  >
                    <Link
                      href="/campaigns"
                      className="home-campaign-link"
                      aria-label={`View the {brand?.companyName ?? 'brand'} campaign`}
                    >
                      <h3 className="home-campaign-brand">{brand?.companyName}</h3>
                      <p className="home-campaign-niche">{campaign.niche}</p>
                      <p className="home-campaign-meta">
                        {brand?.city} · {formatINRCompact(campaign.budgetInr)}
                      </p>
                    </Link>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Right column (0.9fr): review timeline card */}
          <div className="flex flex-col items-center gap-4 w-full max-w-[520px] mx-auto">
            <HomeReviewTimeline />
          </div>
        </div>
      </div>
    </section>
  );
}