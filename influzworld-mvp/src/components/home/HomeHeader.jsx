'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';

const OVERLAY_LINKS = [
  { label: 'Creators', href: '/signup' },
  { label: 'Editors', href: '/signup' },
  { label: 'Brands', href: '/campaigns' },
  { label: 'How it works', href: '#how-it-works' },
  { label: 'About', href: '#footer' },
];

const SEARCH_OVERLAY_LINKS = [
  { label: 'Browse briefs', href: '/campaigns' },
  { label: 'Creators', href: '/signup' },
  { label: 'Editors', href: '/signup' },
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'Log in', href: '/login' },
];

const ICON_SIZE = 24;

const ICON_SEARCH = (
  <svg width={ICON_SIZE} height={ICON_SIZE} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21 -4.3 -4.3" />
  </svg>
);

const ICON_ACCOUNT = (
  <svg width={ICON_SIZE} height={ICON_SIZE} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M19 21v-2a4 4 0 0 0 -4 -4H9a4 4 0 0 0 -4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const ICON_JOIN = (
  <svg width={ICON_SIZE} height={ICON_SIZE} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
  </svg>
);

const ICON_CLOSE = (
  <svg width={ICON_SIZE} height={ICON_SIZE} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M18 6L6 18M6 6l12 12" />
  </svg>
);

export default function HomeHeader() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showHeader, setShowHeader] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);
  const lastScrollY = useRef(0);
  const searchInputRef = useRef(null);

  const textColor = scrolled ? '#0B0B0C' : '#F6F3EE';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const isScrollingDown = y > lastScrollY.current && y > 100;
      setShowHeader(!isScrollingDown);
      lastScrollY.current = y > 0 ? y : 0;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isOpen || searchOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen, searchOpen]);

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
        setSearchOpen(false);
      }
    },
    []
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  useEffect(() => {
    if (searchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [searchOpen]);

  const toggle = () => setIsOpen((prev) => !prev);
  const close = () => setIsOpen(false);
  const openSearch = () => { setIsOpen(false); setSearchOpen(true); };
  const closeSearch = () => setSearchOpen(false);

  const headerBg = scrolled ? 'bg-[#F6F3EE] backdrop-blur-md border-b border-[#B08968]/30' : 'transparent';

  const btnStyle = {
    backgroundColor: 'transparent',
    borderColor: 'transparent',
    outlineColor: scrolled ? '#0B0B0C' : '#B08968',
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 h-[64px] md:h-[80px] transition-colors duration-300 transition-transform duration-300 ease-out ${!showHeader ? 'translate-y-[-100%]' : ''} ${headerBg}`}
        style={{ color: textColor }}
      >
        <div className="grid grid-cols-[1fr_auto_1fr] items-center justify-items-start h-full w-full px-6">
          <button
            type="button"
            onClick={toggle}
            aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isOpen}
            className="relative w-[44px] h-[44px] rounded-sm flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 transition-colors hover:bg-white/5"
            style={btnStyle}
          >
            <span className="block w-[28px] h-[2px] rounded transition-transform duration-300" style={{ backgroundColor: textColor, transformOrigin: 'center' }} />
            <span className="block w-[28px] h-[2px] rounded mt-2 transition-transform duration-300" style={{ backgroundColor: textColor, transformOrigin: 'center' }} />
          </button>
          <Link
            href="/"
            onClick={close}
            className="flex flex-col items-center justify-self-center"
            style={{ textDecoration: 'none' }}
          >
            <span
              className="text-xs uppercase tracking-[0.15em] font-semibold"
              style={{
                fontFamily: "var(--home-sans)",
                letterSpacing: '0.15em',
                fontVariantCaps: 'small-caps',
                color: textColor,
              }}
            >
              Influzworld
            </span>
            <span
              className="text-[10px] mt-1 tracking-widest home-small"
              style={{
                fontFamily: "var(--home-serif)",
                fontStyle: 'italic',
                fontWeight: '300',
                color: textColor,
              }}
            >
              — Where talent meets brands
            </span>
          </Link>

          <div className="flex items-center gap-2 justify-self-end">
            <button
              type="button"
              onClick={openSearch}
              aria-label="Search"
              aria-haspopup="dialog"
              className="relative w-[44px] h-[44px] rounded-sm flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 transition-colors hover:bg-white/5"
              style={btnStyle}
            >
              {ICON_SEARCH}
            </button>
            <Link
              href="/login"
              onClick={close}
              aria-label="Account"
              className="relative w-[44px] h-[44px] rounded-sm flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 transition-colors hover:bg-white/5"
              style={{ ...btnStyle, textDecoration: 'none' }}
            >
              {ICON_ACCOUNT}
            </Link>
            <Link
              href="/signup"
              onClick={close}
              aria-label="Join"
              className="relative w-[44px] h-[44px] rounded-sm flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 transition-colors hover:bg-white/5"
              style={{ ...btnStyle, textDecoration: 'none' }}
            >
              {ICON_JOIN}
            </Link>
          </div>
        </div>
      </header>
      {isOpen && (
        <div
          className="fixed inset-0 z-[60] bg-[#0B0B0C]/95 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center"
          onClick={close}
          role="dialog"
          aria-modal="true"
          aria-label="Main navigation"
        >
          <div className="relative z-10 max-w-md" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={close}
              aria-label="Close navigation menu"
              className="absolute top-4 right-4 w-[44px] h-[44px] rounded-sm flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{
                backgroundColor: 'rgba(246, 243, 238, 0.1)',
                borderColor: 'transparent',
                outlineColor: '#B08968',
              }}
            >
              {ICON_CLOSE}
            </button>

            <nav className="mt-16 space-y-8">
              {OVERLAY_LINKS.map((link, idx) => (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={close}
                  className="block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B08968] transition-colors"
                  style={{
                    textDecoration: 'none',
                    fontFamily: "var(--home-serif)",
                    fontStyle: 'italic',
                    fontWeight: '300',
                    fontSize: 'clamp(2rem, 5vw, 3rem)',
                    letterSpacing: '0.02em',
                    color: '#F6F3EE',
                    display: 'block',
                    animation: 'home-fade-up 800ms cubic-bezier(0.22, 1, 0.36, 1) forwards',
                    opacity: '0',
                    transform: 'translateY(24px)',
                    animationFillMode: 'forwards',
                    WebkitAnimationFillMode: 'forwards',
                    animationDelay: `${idx * 120}ms`,
                  }}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      )}

      {searchOpen && (
        <div
          className="fixed inset-0 z-[60] flex flex-col"
          onClick={closeSearch}
          role="dialog"
          aria-modal="true"
          aria-label="Search"
          style={{
            backgroundColor: scrolled ? '#F6F3EE' : '#0B0B0C',
            color: scrolled ? '#0B0B0C' : '#F6F3EE',
          }}
        >
          <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: 'currentColor', opacity: 0.3 }}>
            <span className="text-xs uppercase tracking-[0.2em] font-semibold home-small" style={{ letterSpacing: '0.2em' }}>
              Search
            </span>
            <button
              type="button"
              onClick={closeSearch}
              aria-label="Close search"
              className="w-[44px] h-[44px] rounded-sm flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{
                backgroundColor: 'transparent',
                borderColor: 'transparent',
                color: 'currentColor',
                outlineColor: scrolled ? '#0B0B0C' : '#B08968',
              }}
            >
              {ICON_CLOSE}
            </button>
          </div>
          <div className="flex-1 flex items-center justify-center px-6">
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search briefs, creators, editors…"
              aria-label="Search"
              className="w-full max-w-md bg-transparent border-b-2 border-current outline-none px-4 py-3 text-xl"
              style={{
                color: 'currentColor',
                caretColor: 'currentColor',
              }}
            />
          </div>
          <nav className="py-6 space-y-4 px-6 overflow-y-auto max-h-[60vh]">
            {SEARCH_OVERLAY_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={closeSearch}
                className="block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B08968]"
                style={{
                  textDecoration: 'none',
                  fontFamily: "var(--home-serif)",
                  fontStyle: 'italic',
                  fontWeight: '300',
                  fontSize: 'clamp(1.25rem, 2vw, 1.75rem)',
                  letterSpacing: '0.02em',
                  color: 'currentColor',
                  display: 'block',
                  padding: '6px 0',
                }}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </>
  );
}
