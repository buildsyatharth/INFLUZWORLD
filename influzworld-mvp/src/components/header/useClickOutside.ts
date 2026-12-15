// src/components/header/useClickOutside.ts — Call onClose when the user clicks
// outside the given element (used for the quick-actions popover).

import { useCallback, useEffect } from 'react';

export function useClickOutside(ref: React.RefObject<HTMLElement | null>, onClose: () => void) {
  const handle = useCallback(
    (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose();
      }
    },
    [onClose, ref],
  );

  useEffect(() => {
    document.addEventListener('mousedown', handle);
    return () => document.removeEventListener('mousedown', handle);
  }, [handle]);
}
