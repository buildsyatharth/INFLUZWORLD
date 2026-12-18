'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';

import { getCreators, getEditors, getHome } from '@/lib/data';
import { formatFollowers } from '@/lib/format';
import type { Creator } from '@/types/creators';
import type { Editor } from '@/types/editors';
import { TalentQuickView } from './TalentQuickView';

type View = 'creators' | 'editors';
type Person = Creator | Editor;

const PADDING_X = 64;
const AUTOPLAY_MS = 4500;

function slugify(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function portraitUrl(name: string) {
  return `/media/talent/${slugify(name)}.svg`;
}

function perViewFromWindow(): number {
  if (typeof window === 'undefined') return 3;
  if (window.matchMedia('(min-width: 1024px)').matches) return 3;
  if (window.matchMedia('(min-width: 768px)').matches) return 2;
  return 1;
}

export default function HomeTalent() {
  const home = getHome();
  const section = home.creators;
  const [view, setView] = useState<View>(() => {
    if (typeof window === 'undefined') return 'creators';
    const hash = window.location.hash.replace(/^#/, '');
    return hash === 'freelancers' || hash === 'editors' ? 'editors' : 'creators';
  });
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Person | null>(null);
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [visible, setVisible] = useState(false);
  const [page, setPage] = useState(0);
  const [stride, setStride] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [brokenPortraits, setBrokenPortraits] = useState<Set<string>>(new Set());

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isDragging = useRef(false);
  const startX = useRef(0);
  const scrollLeftStart = useRef(0);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Scroll-reveal: never leave content invisible.
  //   - IntersectionObserver with generous rootMargin (-10% bottom) so the
  //     section reveals before it fully enters the viewport.
  //   - Reveal immediately if already above the viewport on mount.
  //   - 1.5s no-JS fallback forces visibility so content is never stuck hidden.
  useEffect(() => {
    const el = document.getElementById(view === 'creators' ? 'creators' : 'freelancers');
    if (!el) return;

    const safetyTimer = setTimeout(() => setVisible(true), 1500);

    const rect = el.getBoundingClientRect();
    const alreadyVisible =
      rect.top < window.innerHeight &&
      rect.bottom > 0 &&
      rect.left < window.innerWidth &&
      rect.right > 0;

    if (reducedMotion || alreadyVisible) {
      // Defer to next tick to avoid setState-in-effect-body cascade.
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
      { threshold: 0.01, rootMargin: '0px 0px -10% 0px' }
    );
    observer.observe(el);

    return () => {
      clearTimeout(safetyTimer);
      observer.disconnect();
    };
  }, [view, reducedMotion]);

  const [perView, setPerView] = useState(perViewFromWindow);
  useEffect(() => {
    const lg = window.matchMedia('(min-width: 1024px)');
    const md = window.matchMedia('(min-width: 768px)');
    const onChange = () => setPerView(perViewFromWindow());
    lg.addEventListener('change', onChange);
    md.addEventListener('change', onChange);
    return () => {
      lg.removeEventListener('change', onChange);
      md.removeEventListener('change', onChange);
    };
  }, []);

  const people = view === 'creators' ? getCreators() : getEditors();
  const pages = Math.max(1, Math.ceil(people.length / perView));

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const box = entries[0];
      const width = box.contentRect
        ? box.contentRect.width
        : box.borderBoxSize?.[0]?.inlineSize ?? el.clientWidth;
      setStride(Math.max(1, width - PADDING_X * 2));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [perView]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || stride <= 0) return;
    const target = Math.max(0, Math.min(pages - 1, page)) * stride;
    el.scrollTo({ left: target, behavior: 'auto' });
  }, [page, perView, stride, pages]);

  /* ---------------------------------------------------------------- carousel */
  const stopAutoplay = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
  }, []);

  const startAutoplay = useCallback(() => {
    if (reducedMotion || pages <= 1) return;
    timerRef.current = setInterval(() => {
      setPage((curr) => (curr + 1) % pages);
    }, AUTOPLAY_MS);
  }, [reducedMotion, pages]);

  const resetAutoplay = useCallback(() => {
    stopAutoplay();
    startAutoplay();
  }, [stopAutoplay, startAutoplay]);

  useEffect(() => {
    startAutoplay();
    return () => stopAutoplay();
  }, [startAutoplay, stopAutoplay]);

  const goToPage = useCallback(
    (target: number) => {
      const next = Math.max(0, Math.min(pages - 1, target));
      setPage(next);
      const el = containerRef.current;
      if (el && stride > 0) {
        el.scrollTo({ left: next * stride, behavior: reducedMotion ? 'auto' : 'smooth' });
      }
      resetAutoplay();
    },
    [pages, stride, reducedMotion, resetAutoplay],
  );

  const onScroll = useCallback(() => {
    const el = containerRef.current;
    if (!el || stride <= 0 || dragging) return;
    setPage(Math.min(pages - 1, Math.max(0, Math.round(el.scrollLeft / stride))));
  }, [pages, stride, dragging]);

  const onWheel = useCallback(
    (e: React.WheelEvent<HTMLDivElement>) => {
      if (e.deltaY === 0) return;
      e.preventDefault();
      const el = containerRef.current;
      if (!el) return;
      el.scrollBy({ left: e.deltaY * 2, behavior: reducedMotion ? 'auto' : 'smooth' });
      resetAutoplay();
    },
    [reducedMotion, resetAutoplay],
  );

  const onPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      isDragging.current = true;
      setDragging(true);
      startX.current = e.clientX;
      scrollLeftStart.current = containerRef.current?.scrollLeft ?? 0;
      stopAutoplay();
      containerRef.current?.classList.add('home-talent-dragging');
    },
    [stopAutoplay],
  );

  const onPointerMove = useCallback(
    (e: PointerEvent) => {
      if (!isDragging.current) return;
      const el = containerRef.current;
      if (!el) return;
      el.scrollLeft = scrollLeftStart.current - (e.clientX - startX.current) * 1.5;
    },
    [],
  );

  const onPointerUp = useCallback(() => {
    if (!isDragging.current) return;
    isDragging.current = false;
    setDragging(false);
    const el = containerRef.current;
    el?.classList.remove('home-talent-dragging');
    if (el) {
      const snapped = Math.min(pages - 1, Math.max(0, Math.round(el.scrollLeft / stride)));
      setPage(snapped);
      el.scrollTo({ left: snapped * stride, behavior: reducedMotion ? 'auto' : 'smooth' });
    }
    resetAutoplay();
  }, [pages, stride, reducedMotion, resetAutoplay]);

  useEffect(() => {
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [onPointerMove, onPointerUp]);

  const handleCardClick = (e: React.MouseEvent<HTMLButtonElement>, person: Person) => {
    triggerRef.current = e.currentTarget;
    setSelected(person);
    setOpen(true);
  };

  return (
    <section
      id={view === 'creators' ? 'creators' : 'freelancers'}
      className={`home-section home-fade-section relative ${visible ? 'visible' : ''}`}
      aria-label={section.title}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="flex flex-col items-center gap-3 mb-10 text-center">
          <h2 id="home-talent-heading" className="home-talent-heading">
            {section.title}
          </h2>
          <span className="home-accent-line block">{section.subline}</span>
        </div>

        <div role="tablist" aria-label={section.title} className="home-talent-tabs">
          {section.tabs.map((tab) => (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={view === tab.value}
              onClick={() => {
                setView(tab.value as View);
                setPage(0);
              }}
              className={`home-talent-tab ${view === tab.value ? 'home-talent-tab--active' : ''}`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="home-talent-wrap">
          <button
            type="button"
            aria-label="Scroll talent left"
            disabled={page === 0}
            onClick={() => goToPage(page - 1)}
            className={`home-talent-arrow home-talent-arrow--prev ${
              page === 0 ? 'home-talent-arrow--disabled' : ''
            }`}
          >
            ‹
          </button>

          <div
            ref={containerRef}
            role="region"
            tabIndex={0}
            aria-label="Talent carousel"
            onWheel={onWheel}
            onScroll={onScroll}
            onPointerDown={onPointerDown}
            className={`home-talent-row ${dragging ? 'home-talent-dragging' : ''}`}
            style={{ touchAction: dragging ? 'none' : undefined }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') {
                e.preventDefault();
                goToPage(page - 1);
              } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                goToPage(page + 1);
              } else if (e.key === 'Home') {
                e.preventDefault();
                goToPage(0);
              } else if (e.key === 'End') {
                e.preventDefault();
                goToPage(pages - 1);
              }
            }}
          >
            {people.map((person) => {
              const svg = portraitUrl(person.name);
              const isCreator = 'followers' in person;
              const tags = isCreator ? person.niche : [person.specialty];
              const portraitFailed = brokenPortraits.has(person.id);

              return (
                <button
                  key={person.id}
                  type="button"
                  aria-label={`View profile for ${person.name}, ${person.role} from ${person.city}`}
                  onClick={(e) => handleCardClick(e, person)}
                  className="home-talent-card"
                  style={{
                    width: stride > 0 ? `${stride / perView}px` : undefined,
                  }}
                >
                  {portraitFailed ? (
                    <div
                      className="home-talent-image-fallback"
                      aria-hidden="true"
                    >
                      {initials(person.name)}
                    </div>
                  ) : (
                    <Image
                      src={svg}
                      alt={`${person.name}, ${person.role} from ${person.city}`}
                      width={800}
                      height={800}
                      sizes="(max-width: 768px) 100vw, (max-width: 1024px) 44vw, 28vw"
                      loading="lazy"
                      decoding="async"
                      className="home-talent-image"
                      unoptimized
                      onError={(e) => {
                        (e.target as HTMLImageElement).onerror = null;
                        setBrokenPortraits((prev) => new Set(prev).add(person.id));
                      }}
                    />
                  )}
                  <div className="home-talent-gradient" />
                  <div className="home-talent-overlay">
                    <span className="home-talent-role">{person.role}</span>
                    <h3 className="home-talent-name">{person.name}</h3>
                    <p className="home-talent-city">{person.city}</p>
                    <ul className="home-talent-tags">
                      {tags.map((tag) => (
                        <li key={tag} className="home-talent-tag">
                          {tag}
                        </li>
                      ))}
                    </ul>
                    {isCreator ? (
                      <p className="home-talent-followers">
                        {formatFollowers(person.followers)} followers
                      </p>
                    ) : null}
                    <div className="home-talent-languages">
                      {person.languages.map((lang) => (
                        <span key={lang} className="home-talent-chip">
                          {lang}
                        </span>
                      ))}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            aria-label="Scroll talent right"
            disabled={page >= pages - 1}
            onClick={() => goToPage(page + 1)}
            className={`home-talent-arrow home-talent-arrow--next ${
              page >= pages - 1 ? 'home-talent-arrow--disabled' : ''
            }`}
          >
            ›
          </button>
        </div>

        {pages > 1 && (
          <div className="home-talent-dots">
            {[...Array(pages)].map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Show page ${i + 1}`}
                aria-current={i === page ? 'true' : undefined}
                onClick={() => goToPage(i)}
                className="home-talent-dot"
              />
            ))}
          </div>
        )}
      </div>

      <TalentQuickView open={open} person={selected} onClose={() => setOpen(false)} />
    </section>
  );
}