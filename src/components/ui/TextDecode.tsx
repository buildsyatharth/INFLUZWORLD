"use client";

import { useEffect, useState } from "react";

const GLYPHS = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#$*";

type TextDecodeProps = {
  text: string;
  durationMs?: number;
  className?: string;
};

/**
 * Resolves a fast ~0.8s scramble/decode animation into the target string on mount.
 */
export default function TextDecode({
  text,
  durationMs = 780,
  className = "",
}: TextDecodeProps) {
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let frameId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min((now - start) / durationMs, 1);
      const lockedCount = Math.floor(progress * text.length);

      let next = "";
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (ch === " " || ch === "." || ch === "," || i < lockedCount) {
          next += ch;
        } else {
          next += GLYPHS[Math.floor((now / 28 + i * 7) % GLYPHS.length)];
        }
      }

      setDisplay(progress >= 1 ? text : next);
      if (progress < 1) {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [text, durationMs]);

  return (
    <span className={className} aria-label={text}>
      <span aria-hidden="true">{display}</span>
    </span>
  );
}
