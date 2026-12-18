// src/components/header/MenuOverlay.tsx — Full-screen navigation menu overlay.
//
// Items come from home.json ("menu"); each label maps to a front page anchor
// defined in src/lib/anchors.ts. Sections that are not built yet simply do
// nothing when tapped — no broken state.

'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';

import { ANCHORS, anchorForLabel, scrollToAnchor } from '@/lib/anchors';
import { type Link as HomeLink } from '@/types/home';
import { ICON_CLOSE } from './icons';
import { useFocusTrap } from './useFocusTrap';
import { JoinButton } from '@/components/shared/JoinButton';

interface MenuOverlayProps {
  open: boolean;
  onClose: () => void;
  items: HomeLink[];
  joinLabel: string;
  joinHref: string;
  scrolled: boolean;
}

const CHARCOAL = '#0B0B0C';
const CREAM = '#F6F3EE';

export default function MenuOverlay({
  open,
  onClose,
  items,
  joinLabel,
  joinHref,
  scrolled,
}: MenuOverlayProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const router = useRouter();

  useFocusTrap(containerRef, open, onClose);

  // Scroll lock is owned by Header; this mirror keeps the overlay itself safe
  // if it is ever rendered standalone.
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const text = scrolled ? CHARCOAL : CREAM;

  const navigate = useCallback(
    (href: string) => {
      onClose();
      if (href.startsWith('#')) {
        // Update the hash first so the destination section can react to it.
        if (window.location.hash !== href) {
          window.location.hash = href;
        } else {
          // Same hash: re-announce it so the section can re-activate.
          window.dispatchEvent(new HashChangeEvent("hashchange"));
        }
        // The overlay unmounts and the body scroll-lock is released after
        // closing, so retry the scroll over a few frames until the target is
        // present and scrollable.
        let attempts = 0;
        const tryScroll = () => {
          attempts += 1;
          if (scrollToAnchor(href) || attempts >= 20) return;
          requestAnimationFrame(tryScroll);
        };
        requestAnimationFrame(() => requestAnimationFrame(tryScroll));
      } else {
        router.push(href);
      }
    },
    [onClose, router],
  );

  const itemStyle = useMemo(
    () => ({
      fontFamily: 'var(--home-serif)',
      fontStyle: 'italic',
      fontWeight: '300' as const,
      fontSize: 'clamp(2rem, 6vw, 2.75rem)' as const,
      letterSpacing: '0.02em' as const,
      color: text,
      display: 'block' as const,
    }),
    [text],
  );

  return (
    <div
      ref={containerRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label="Main navigation"
      className="fixed inset-0 z-[60] flex flex-col min-h-full"
      style={{
        backgroundColor: `${CHARCOAL} / d6`,
        backdropFilter: 'blur(8px)',
        color: text,
      }}
    >
      {/* Backdrop: taps outside the content panel close the menu. */}
      <button
        type="button"
        aria-hidden="true"
        tabIndex={-1}
        className="absolute inset-0"
        onClick={onClose}
        style={{ backgroundColor: 'transparent' }}
      />

      <div className="relative z-10 flex flex-col min-h-full p-6 md:p-12">
        <div className="flex justify-end">
          <button
            ref={closeRef}
            type="button"
            aria-label="Close navigation menu"
            className="w-[44px] h-[44px] rounded-sm flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 transition-colors hover:bg-white/10"
            onClick={onClose}
            style={{
              color: text,
              backgroundColor: 'rgba(246, 243, 238, 0.08)',
              borderColor: 'transparent',
              outlineColor: '#B08968',
            }}
          >
            {ICON_CLOSE}
          </button>
        </div>

        <nav className="mt-16 flex-1 space-y-2">
          {items.map((item, idx) => {
            const anchorKey = anchorForLabel(item.label);
            const href = anchorKey ? ANCHORS[anchorKey] : item.to;
            return (
              <Link
                key={item.label}
                href={href}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(href);
                }}
                className="home-reveal--enter block transition-colors hover:text-[#B08968] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B08968]"
                style={{
                  ...itemStyle,
                  animation: 'home-fade-up 800ms cubic-bezier(0.22, 1, 0.36, 1) forwards',
                  animationDelay: `${idx * 100}ms`,
                  textDecoration: 'none',
                }}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto pt-12">
          <JoinButton
            label={joinLabel}
            to="/auth?tab=signup"
            textIndent="0.02em"
            className="mx-auto"
            style={{
              width: 'fit-content',
              marginLeft: 'auto',
              marginRight: 'auto',
              display: 'inline-flex',
            }}
          />
        </div>
      </div>
    </div>
  );
}
