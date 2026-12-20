"use client";

import { useEffect, useRef, useState } from "react";

export default function CursorGlow() {
  const cursorRef = useRef({ x: 0.5, y: 0.5 });
  const trailRef = useRef({ x: 0.5, y: 0.5 });
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(media.matches);
    const handler = () => setReducedMotion(media.matches);
    media.addEventListener("change", handler);
    return () => media.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const handleMove = (e: MouseEvent) => {
      cursorRef.current = {
        x: e.clientX / window.innerWidth,
        y: e.clientY / window.innerHeight,
      };
    };
    window.addEventListener("mousemove", handleMove, { passive: true });

    const frame = () => {
      // simple lerp for trailing ambience
      trailRef.current.x += (cursorRef.current.x - trailRef.current.x) * 0.08;
      trailRef.current.y += (cursorRef.current.y - trailRef.current.y) * 0.08;
      const root = document.documentElement;
      root.style.setProperty("--cursor-x", String(cursorRef.current.x));
      root.style.setProperty("--cursor-y", String(cursorRef.current.y));
      root.style.setProperty("--trail-x", String(trailRef.current.x));
      root.style.setProperty("--trail-y", String(trailRef.current.y));
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    return () => window.removeEventListener("mousemove", handleMove);
  }, [reducedMotion]);

  return null; // renders nothing; effect is via CSS variables on :root
}
