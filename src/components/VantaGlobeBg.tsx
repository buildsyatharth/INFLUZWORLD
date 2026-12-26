"use client";

import { useEffect, useRef } from "react";
import type { VantaEffect } from "vanta/dist/vanta.globe.min";

/**
 * Fixed full-viewport Vanta.js 3D Globe backdrop configured with BRANDKIT 004 colors.
 */
export default function VantaGlobeBg() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    let cancelled = false;
    let vantaEffect: VantaEffect | null = null;

    const initGlobe = async () => {
      try {
        const [THREE, vantaModule] = await Promise.all([
          import("three"),
          import("vanta/dist/vanta.globe.min"),
        ]);
        if (cancelled || !containerRef.current) return;

        const GLOBE = vantaModule.default;
        if (typeof GLOBE !== "function") return;

        vantaEffect = GLOBE({
          el: containerRef.current,
          THREE,
          backgroundColor: 0x131a24,
          color: 0x8cc6c5,
          color2: 0x7973d3,
          size: 1.0,
          mouseControls: true,
          touchControls: true,
          gyroControls: false,
          minHeight: 200,
          minWidth: 200,
        });
      } catch {
        // WebGL unavailable or blocked; keep #131A24 fallback surface.
      }
    };

    void initGlobe();

    return () => {
      cancelled = true;
      if (vantaEffect) {
        vantaEffect.destroy();
        vantaEffect = null;
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="fixed inset-0 -z-10 pointer-events-none"
      style={{ backgroundColor: "#131A24" }}
    />
  );
}
