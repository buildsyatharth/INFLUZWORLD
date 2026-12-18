"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";

import { getFrontpageBrands, getFrontpageCreators } from "@/lib/data";

import "./aesthetics.css";

type SignalMarqueeProps = {
  variant?: "hero" | "ribbon" | "footer";
  className?: string;
};

type SignalItem = {
  label: string;
  color: string;
};

const PHRASES = [
  "Ideas in motion",
  "Made in India",
  "Where craft meets speed",
  "Frames that feel alive",
  "Made to move",
  "The edit, elevated",
];

const COLORS = [
  "var(--saffron)",
  "var(--rose)",
  "var(--teal)",
  "#b8baff",
  "var(--emerald)",
];

function useReducedMotion() {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia("(prefers-reduced-motion: reduce)");
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );
}

function usePageHidden() {
  return useSyncExternalStore(
    (onChange) => {
      document.addEventListener("visibilitychange", onChange);
      return () => document.removeEventListener("visibilitychange", onChange);
    },
    () => document.visibilityState === "hidden",
    () => false
  );
}

export default function SignalMarquee({
  variant = "hero",
  className = "",
}: SignalMarqueeProps) {
  const reducedMotion = useReducedMotion();
  const pageHidden = usePageHidden();
  const rootRef = useRef<HTMLElement>(null);
  const [hovered, setHovered] = useState(false);
  const [inView, setInView] = useState(true);

  const items = useMemo<SignalItem[]>(() => {
    const brands = getFrontpageBrands().map((brand) => brand.name);
    const creators = getFrontpageCreators().map((creator) => creator.name);
    return [...brands, ...creators, ...PHRASES].map((label, index) => ({
      label,
      color: COLORS[index % COLORS.length],
    }));
  }, []);

  useEffect(() => {
    const element = rootRef.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.01 }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const paused = reducedMotion || pageHidden || !inView || hovered;
  const rowCount = variant === "hero" ? 3 : 1;

  return (
    <section
      ref={rootRef}
      className={`signal-marquee signal-marquee--${variant} ${className}`}
      data-testid="signal-marquee"
      data-variant={variant}
      data-paused={paused}
      aria-label="Influzworld community signal"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setHovered(false);
      }}
    >
      <span className="sr-only" data-testid="signal-marquee-accessible-text">
        {items.map((item) => item.label).join(", ")}
      </span>

      {reducedMotion ? (
        <div className="signal-marquee__static" data-testid="signal-marquee-static">
          {items.map((item, index) => (
            <span
              key={`${item.label}-${index}`}
              className="signal-marquee__word"
              style={{ color: item.color }}
            >
              {item.label}
            </span>
          ))}
        </div>
      ) : (
        <div className="signal-marquee__viewport" aria-hidden="true">
          {Array.from({ length: rowCount }, (_, row) => (
            <div
              key={row}
              className={`signal-marquee__row signal-marquee__row--${row % 2 === 0 ? "forward" : "reverse"}`}
              data-testid={`signal-marquee-track-${row}`}
              style={{
                animationDuration: `${38 + row * 9}s`,
                animationPlayState: paused ? "paused" : "running",
              }}
            >
              {[0, 1].map((copy) => (
                <div key={copy} className="signal-marquee__copy">
                  {items.map((item, index) => (
                    <span
                      key={`${copy}-${item.label}-${index}`}
                      className={`signal-marquee__word signal-marquee__word--${row === 1 ? "outline" : "filled"}`}
                      style={{
                        color: item.color,
                        "--signal-word-color": item.color,
                      } as React.CSSProperties}
                    >
                      {item.label}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
