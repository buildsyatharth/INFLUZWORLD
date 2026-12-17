// src/components/shared/ComingSoon.tsx
// Shared "Coming soon" toast used for footer links that point at pages which
// do not exist yet. Clicking such a link shows a toast instead of navigating
// (and thus instead of a 404).
'use client';

import { useEffect, useRef, useState } from "react";

interface ComingSoonLinkProps {
  children: React.ReactNode;
  /** Toast message. */
  message?: string;
  /** Extra classes applied to the link. */
  className?: string;
}

export function ComingSoonLink({
  children,
  message = "Coming soon",
  className,
}: ComingSoonLinkProps) {
  const [open, setOpen] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!open) return;
    timerRef.current = setTimeout(() => setOpen(false), 3000);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [open]);

  const dismiss = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setOpen(false);
  };

  return (
    <>
      <a
        href="#"
        onClick={(e) => {
          e.preventDefault();
          setOpen(true);
        }}
        className={className}
        aria-label={message}
        aria-describedby="coming-soon-toast"
      >
        {children}
      </a>
      {open && (
        <div
          id="coming-soon-toast"
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className="fixed bottom-[70px] left-1/2 -translate-x-1/2 z-50 rounded-sm border border-[#B08968]/50 bg-[#0B0B0C] px-4 py-2.5 text-[#F6F3EE] text-xs font-sans tracking-widest uppercase shadow-[0_0_24px_rgba(0,0,0,0.6)]"
        >
          {message}
          <button
            type="button"
            onClick={dismiss}
            className="ml-2 text-[#F6F3EE] underline underline-offset-2 hover:decoration-transparent focus-visible:outline-2 focus-visible:outline-offset-2"
            aria-label="Dismiss"
          >
            ✕
          </button>
        </div>
      )}
    </>
  );
}
