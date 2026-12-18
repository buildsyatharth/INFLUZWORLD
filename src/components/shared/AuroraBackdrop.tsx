"use client";

import { useEffect, useRef, useState } from "react";

import "./aurora.css";

export type AuroraHue = "saffron" | "rose" | "teal" | "indigo" | "emerald";
export type AuroraPlacement =
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right"
  | "center";

type AuroraBackdropProps = {
  hues?: AuroraHue[];
  placements?: AuroraPlacement[];
  intensity?: number;
  className?: string;
};

export default function AuroraBackdrop({
  hues = ["indigo", "teal"],
  placements = ["top-left", "bottom-right"],
  intensity = 0.42,
  className = "",
}: AuroraBackdropProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(true);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => setActive(entry.isIntersecting),
      { threshold: 0.01 }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`aurora-backdrop ${className}`}
      data-active={active}
      data-testid="aurora-backdrop"
      aria-hidden="true"
      style={{ "--aurora-opacity": intensity } as React.CSSProperties}
    >
      {hues.map((hue, index) => (
        <div
          key={`${hue}-${index}`}
          className={`aurora-field aurora-field--${hue} aurora-field--${placements[index % placements.length]}`}
        />
      ))}
    </div>
  );
}
