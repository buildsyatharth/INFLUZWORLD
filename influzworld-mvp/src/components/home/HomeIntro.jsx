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
      <div className="max-w-[1200px] mx-auto px-6 md:px-12" style={{ maxWidth: '1200px' }}>
        {/* Two-column grid: content (1fr) | review timeline (1.1fr), vertically centered, gap 48px.
             min-width: 0 on both columns keeps content from blowing out the grid and pushing
             the timeline card off the viewport. Stacks to one column below 1024px. */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,_1fr)_minmax(0,_1.1fr)] lg:gap-48 items-center">
          {/* Left column (1fr): copy + value-prop rows + campaign cards */}
          <div className="min-w-0 flex flex-col gap-8">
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

            {/* Value-prop rows derived from home.json via getHome().
                 Capped at ~520px so the rows never stretch to fill their column. */}
            <ul className="space-y-5" role="list" style={{ maxWidth: '520px' }}>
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
            <div className="home-campaign-fan" style={{ minHeight: '260px' }}>
              {featured.map((campaign, i) => {
                const brand = brandsById.get(campaign.brandId);
                return (
                  <article
                    key={campaign.id}
                    className="home-campaign-card"
                    style={{
                      transform: i === 0 ? 'rotate(-1deg)' : i === 1 ? 'rotate(0deg)' : 'rotate(1deg)',
                      zIndex: 3 - i,
                    }}
                  >
                    <Link
                      href="/campaigns"
                      className="home-campaign-link"
                      aria-label={`View the {brand?.companyName ?? 'brand'} campaign`}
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

          {/* Right column (1.1fr): review timeline card */}
          <div className="min-w-0 flex flex-col items-center gap-4 w-full max-w-[520px] mx-auto">
            <HomeReviewTimeline />
          </div>
        </div>
      </div>
    </section>
  );
}