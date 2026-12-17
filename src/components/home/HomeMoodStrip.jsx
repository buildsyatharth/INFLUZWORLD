'use client';

import { useEffect, useRef, useState } from 'react';

import homeContent from '@/data/homeContent';

export default function HomeMoodStrip() {
  const containerRef = useRef(null);
  const [isReducedMotion, setIsReducedMotion] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setIsReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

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

  const handleImgError = (e) => {
    e.target.onError = null;
    e.target.src = '/home/placeholder.webp';
  };

  const allImages = [...homeContent.moodStrip, ...homeContent.moodStrip];

  return (
    <section
      id="mood-strip"
      className={`home-mood-strip home-fade-section ${visible ? 'visible' : ''}`}
      ref={containerRef}
      aria-label="Mood strip — behind the scenes"
    >
      <div
        className="home-mood-track"
        style={{
          animationPlayState:
            isReducedMotion || !visible ? 'paused' : 'running',
        }}
      >
        {allImages.map((img, i) => (
          <img
            key={`${img.src}-${i}`}
            src={img.src}
            alt={img.alt}
            loading="lazy"
            decoding="async"
            onError={handleImgError}
            width={400}
            height={267}
            className="home-mood-img"
          />
        ))}
      </div>
    </section>
  );
}
