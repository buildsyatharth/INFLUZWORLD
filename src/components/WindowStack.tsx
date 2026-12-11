"use client";

import { HeroWindow } from "./HeroWindow";

interface WindowStackConfig {
  windows: Array<{
    id: string;
    image: string;
    imageAlt: string;
    headline: string;
    subhead: string;
    ctaLabel: string;
    ctaHref: string;
    imagePosition?: "left" | "right";
  }>;
}

export function WindowStack({ windows }: WindowStackConfig) {
  return (
    <div className="w-full overflow-hidden relative">
      {windows.map((window, index) => (
        <HeroWindow
          key={window.id}
          delay={index * 300}
          imagePosition={window.imagePosition}
          {...window}
        />
      ))}
    </div>
  );
}