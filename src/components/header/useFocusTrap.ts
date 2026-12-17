// src/components/header/useFocusTrap.ts — Traps Tab focus inside an overlay,
// closes on Escape, and restores focus to the previously active element.

import { useEffect, useRef } from 'react';

const FOCUSABLE_SELECTOR =
  'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

export function useFocusTrap(
  ref: React.RefObject<HTMLElement | null>,
  isOpen: boolean,
  onClose: () => void,
) {
  const previous = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const container = ref.current;
    previous.current = document.activeElement as HTMLElement | null;
    container?.focus();

    const onKeydown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== 'Tab') return;
      e.preventDefault();
      const focusables = Array.from(
        container?.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR) ?? [],
      );
      if (!focusables.length) return;
      const idx = focusables.indexOf(document.activeElement as HTMLElement);
      const next = e.shiftKey
        ? focusables[(idx - 1 + focusables.length) % focusables.length]
        : focusables[(idx + 1) % focusables.length];
      next.focus();
    };

    document.addEventListener('keydown', onKeydown);
    return () => {
      document.removeEventListener('keydown', onKeydown);
      previous.current?.focus({ preventScroll: true });
      previous.current = null;
    };
  }, [isOpen, onClose, ref]);
}
