// src/components/header/useHeaderScroll.ts — Header scroll behaviour.
//
// - Transparent over the hero, cream with dark text once the page is scrolled
//   past ~80px (smooth colour transition).
// - Hides when scrolling down, shows again when scrolling up.

import { useCallback, useEffect, useRef, useState } from 'react';

export function useHeaderScroll() {
  const [scrolled, setScrolled] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.scrollY > 80;
  });
  const [showHeader, setShowHeader] = useState(() => {
    if (typeof window === 'undefined') return true;
    return window.scrollY <= 100;
  });
  const lastY = useRef(
    typeof window === 'undefined' ? 0 : window.scrollY,
  );
  const raf = useRef<number | null>(null);

  const update = useCallback(() => {
    const y = window.scrollY;
    setScrolled(y > 80);
    const scrollingDown = y > lastY.current && y > 100;
    setShowHeader(!scrollingDown || y <= 100);
    lastY.current = y;
  }, []);

  useEffect(() => {
    const onScroll = () => {
      if (raf.current !== null) cancelAnimationFrame(raf.current);
      raf.current = requestAnimationFrame(update);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (raf.current !== null) cancelAnimationFrame(raf.current);
      window.removeEventListener('scroll', onScroll);
    };
  }, [update]);

  return { scrolled, showHeader };
}
