'use client';

import homeContent from '@/data/homeContent';
import TextReveal from './TextReveal';

export default function HomeDivider() {
  return (
    <section className="home-divider" aria-hidden="true">
      <img
        src="/home/post-production.webp"
        alt=""
        loading="lazy"
        decoding="async"
        width={1600}
        height={500}
        className="home-divider-img"
        onError={(e) => {
          e.target.onError = null;
          e.target.src = '/home/placeholder.webp';
        }}
      />
      <div className="home-divider-line">
        <TextReveal tag="span" animation={homeContent.animation}>
          {homeContent.divider.line}
        </TextReveal>
      </div>
    </section>
  );
}
