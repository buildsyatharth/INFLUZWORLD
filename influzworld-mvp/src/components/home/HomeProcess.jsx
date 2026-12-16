'use client';

import { useState, useEffect, useRef } from 'react';

import homeContent from '@/data/homeContent';
import TextReveal from './TextReveal';

const { process: processData } = homeContent;

function CountUpNumber({ target, className, style }) {
  const [displayed, setDisplayed] = useState(0);
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          let current = 0;
          const increment = Math.ceil(target / 40);
          const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
              setDisplayed(target);
              clearInterval(timer);
              observer.unobserve(el);
            } else {
              setDisplayed(current);
            }
          }, 16);
          return () => clearInterval(timer);
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [target]);

  return (
    <span ref={ref} className={className} style={style}>
      {displayed === 0 ? target : displayed.toString().padStart(2, '0')}
    </span>
  );
}

export default function HomeProcess() {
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
  // at opacity 0 (which previously left a blank black band above the talent
  // section when the observer never fired before the user scrolled).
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
    <section
      id="how-it-works"
      ref={containerRef}
      className={`home-section home-fade-section relative ${visible || reducedMotion ? 'visible' : ''}`}
      style={{
        backgroundColor: '#0B0B0C',
        color: '#F6F3EE',
      }}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="flex flex-col items-center text-center gap-2 mb-10">
          <TextReveal tag="span" animation={homeContent.animation} className="block">
            How it works
          </TextReveal>
          <h2 className="home-section-headline mt-2 mb-2">
            <TextReveal tag="span" animation={homeContent.animation} className="block">
              A three-step vault
            </TextReveal>
          </h2>
          <span className="home-accent-line block">
            <TextReveal tag="span" animation={homeContent.animation} className="block">
              Raw footage in, finished edit out.
            </TextReveal>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-0 items-stretch" style={{ position: 'relative' }}>
          {processData.steps.map((step, i) => (
            <div
              key={step.num}
              className="relative py-16 md:py-24 px-6 flex flex-col h-full"
              style={{
                borderRight:
                  i < processData.steps.length - 1
                    ? '1px solid rgba(246, 243, 238, 0.10)'
                    : 'none',
              }}
            >
              <span
                className="block mb-6 home-process-num"
                style={{
                  fontFamily: 'var(--home-sans)',
                  fontWeight: 300,
                  fontSize: 'clamp(4rem, 8vw, 7rem)',
                  lineHeight: 0.9,
                  letterSpacing: '-0.05em',
                  color: '#B08968',
                }}
              >
                <CountUpNumber target={parseInt(step.num)} />
              </span>
              <h3
                className="font-normal mb-4 tracking-tight text-center"
                style={{
                  fontFamily: 'var(--home-sans)',
                  fontWeight: 300,
                  fontSize: '1.5rem',
                  color: '#F6F3EE',
                }}
              >
                {step.title}
              </h3>
              <p
                className="leading-relaxed text-center max-w-[34ch] mx-auto"
                style={{
                  fontFamily: 'var(--home-sans)',
                  fontWeight: 400,
                  fontSize: '1.0625rem',
                  color: 'rgba(246, 243, 238, 0.60)',
                }}
              >
                {step.text}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div
          className="flex flex-wrap justify-center gap-6 md:gap-8 border-t border-[#F6F3EE]/10 pt-8 md:pt-16 pb-8"
          style={{
            fontFamily: 'var(--home-sans)',
            fontSize: '0.875rem',
            textTransform: 'uppercase',
            letterSpacing: '0.25em',
            fontWeight: 400,
            color: 'rgba(246, 243, 238, 0.85)',
            textAlign: 'center',
          }}
        >
          {processData.trust.map((claim) => (
            <span key={claim}>{claim}</span>
          ))}
        </div>
      </div>
    </section>
  );
}
