// src/components/header/QuickActionsPopover.tsx — Small quick-action menu opened
// from the header plus icon: join, post a brief, become a freelancer.

'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

import { ICON_CLOSE } from './icons';
import { useClickOutside } from './useClickOutside';
import { useFocusTrap } from './useFocusTrap';

interface QuickActionsPopoverProps {
  open: boolean;
  onClose: () => void;
  scrolled: boolean;
}

const ACTIONS = [
  { label: 'Join Influzworld', href: '/auth?tab=signup' },
  { label: 'Post a brief', href: '/campaigns' },
  { label: 'Become a freelancer', href: '/auth?tab=signup&role=freelancer' },
] as const;

const CHARCOAL = '#0B0B0C';
const CREAM = '#F6F3EE';

export default function QuickActionsPopover({
  open,
  onClose,
  scrolled,
}: QuickActionsPopoverProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const text = scrolled ? CHARCOAL : CREAM;
  const surface = scrolled ? CREAM : CHARCOAL;

  useClickOutside(containerRef, onClose);
  useFocusTrap(containerRef, open, onClose);

  useEffect(() => {
    if (open && containerRef.current) {
      containerRef.current.focus();
    }
  }, [open]);

  const navigate = useCallback(
    (href: string) => {
      onClose();
      router.push(href);
    },
    [onClose, router],
  );

  return (
    <div
      ref={containerRef}
      tabIndex={-1}
      role="menu"
      className="fixed z-[70] top-[76px] md:top-[92px] right-[14px] md:right-[20px] w-[220px] rounded-sm border flex flex-col shadow-lg"
      style={{
        backgroundColor: surface,
        color: text,
        borderColor: scrolled ? '#B08968' : 'rgba(246, 243, 238, 0.35)',
        borderWidth: 1,
        boxShadow:
          scrolled
            ? '0 20px 40px rgba(11, 11, 12, 0.35)'
            : '0 20px 40px rgba(246, 243, 238, 0.15)',
      }}
    >
      {/* Backdrop: taps outside the popover close it. */}
      <button
        type="button"
        aria-hidden="true"
        tabIndex={-1}
        className="absolute inset-0 z-0"
        onClick={onClose}
        style={{ backgroundColor: 'transparent' }}
      />

      <div className="relative z-10 flex flex-col">
        {ACTIONS.map((action, idx) => (
          <Link
            key={action.label}
            href={action.href}
            onClick={(e) => {
              e.preventDefault();
              navigate(action.href);
            }}
            className="flex items-center justify-between px-5 py-3.5 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 transition-colors hover:bg-white/10"
            style={{
              textDecoration: 'none',
              color: text,
              borderBottom:
                idx < ACTIONS.length - 1
                  ? `1px solid ${scrolled ? 'rgba(11, 11, 12, 0.10)' : 'rgba(246, 243, 238, 0.35)'}`
                  : undefined,
            }}
          >
            <span>{action.label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
