// src/components/header/Header.tsx — Front page header system.
//
// - 3-zone layout: left menu button, centered wordmark with tagline beneath,
//   right icons (search, account, plus). Nothing overlaps at any width.
// - Transparent over the hero; cream with dark text once scrolled past ~80px,
//   with a smooth colour transition. Hides on scroll down, shows on scroll up.
// - Menu overlay: full screen, focus trap, ESC to close, scroll lock, staggered
//   reveal, close button, centred "Join Influzworld" button at the bottom.
// - Search overlay: instant fuzzy search across creators, editors, campaigns
//   and journal; grouped results; arrows / Enter / ESC keyboard nav.
// - Plus popover: Join Influzworld, Post a brief, Become an editor.
//
// All copy comes from src/lib/data.ts loaders; nothing is hardcoded except the
// brand wordmark and the tagline specified for this header.

'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

import { getHome } from '@/lib/data';
import { type Link as HomeLink } from '@/types/home';
import { ICON_ACCOUNT, ICON_MENU, ICON_PLUS, ICON_SEARCH } from './icons';
import MenuOverlay from './MenuOverlay';
import QuickActionsPopover from './QuickActionsPopover';
import SearchOverlay from './SearchOverlay';
import { useClickOutside } from './useClickOutside';
import { useHeaderScroll } from './useHeaderScroll';

const CHARCOAL = '#0B0B0C';
const CREAM = '#F6F3EE';
const CREAM_MUTE = 'rgba(246, 243, 238, 0.70)';
const CHARCOAL_MUTE = 'rgba(11, 11, 12, 0.55)';

export default function Header() {
  const home = getHome();
  const menuItems: HomeLink[] = home.menu;
  const joinLabel = home.closingCta.button.label;
  const joinHref = home.closingCta.button.to;
  const router = useRouter();

  const { scrolled, showHeader } = useHeaderScroll();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const popoverTriggerRef = useRef<HTMLButtonElement>(null);

  const anyOpen = menuOpen || searchOpen || popoverOpen;

  // Lock body scroll while any overlay is open.
  useEffect(() => {
    document.body.style.overflow = anyOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [anyOpen]);

  const text = scrolled ? CHARCOAL : CREAM;
  const mute = scrolled ? CHARCOAL_MUTE : CREAM_MUTE;
  const outlineColor = scrolled ? CHARCOAL : '#B08968';

  const headerStyle = {
    backgroundColor: scrolled ? CREAM : 'transparent',
    color: text,
    transition: 'background-color 400ms ease, color 400ms ease',
  };

  const closeAll = () => {
    setMenuOpen(false);
    setSearchOpen(false);
    setPopoverOpen(false);
  };

  const navigate = useCallback(
    (href: string) => {
      closeAll();
      if (href.startsWith('#')) {
        // Sections that are not built yet simply do nothing.
        void document.getElementById(href.slice(1))?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      } else {
        router.push(href);
      }
    },
    [router],
  );

  const toggleMenu = () => {
    setSearchOpen(false);
    setPopoverOpen(false);
    setMenuOpen((prev) => !prev);
  };
  const openSearch = () => {
    setMenuOpen(false);
    setPopoverOpen(false);
    setSearchOpen(true);
  };
  const togglePopover = () => {
    setMenuOpen(false);
    setSearchOpen(false);
    setPopoverOpen((prev) => !prev);
  };

  // Clicking outside the popover while it is open closes it.
  useClickOutside(popoverTriggerRef, () => setPopoverOpen(false));

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 min-h-[64px] md:min-h-[80px] transition-transform duration-400 ease-out ${
          !showHeader ? 'translate-y-[-100%]' : ''
        } ${scrolled ? 'border-b border-[#B08968]/30' : ''}`}
        style={headerStyle}
      >
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 w-full px-6 md:px-8">
          {/* Zone 1: menu button */}
          <button
            ref={menuTriggerRef}
            type="button"
            onClick={toggleMenu}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-haspopup="dialog"
            className={`relative w-[44px] h-[44px] rounded-sm flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 transition-colors ${scrolled ? 'hover:bg-[#0B0B0C]/10' : 'hover:bg-[#FFFFFF]/10'}`}
            style={{ color: text, borderColor: 'transparent', outlineColor }}
          >
            {ICON_MENU}
          </button>

          {/* Zone 2: centered wordmark with tagline beneath */}
          <Link
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
            className="flex flex-col items-center justify-self-center min-w-0"
            style={{ textDecoration: 'none' }}
          >
            <span
              className="font-serif font-light uppercase tracking-[0.24em] leading-none"
              style={{
                fontSize: 'clamp(1.25rem, 5vw, 1.75rem)',
                color: text,
              }}
            >
              INFLUZWORLD
            </span>
            <span
              className="font-serif italic font-light tracking-widest mt-1.5"
              style={{
                fontSize: '10px',
                color: mute,
              }}
            >
              Where talent meets brands
            </span>
          </Link>

          {/* Zone 3: icons (search, account, plus) */}
          <div className="flex items-center gap-2 justify-self-end">
            <button
              type="button"
              onClick={openSearch}
              aria-label="Search"
              aria-haspopup="dialog"
              className={`relative w-[44px] h-[44px] rounded-sm flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 transition-colors ${scrolled ? 'hover:bg-[#0B0B0C]/10' : 'hover:bg-[#FFFFFF]/10'}`}
              style={{ color: text, borderColor: 'transparent', outlineColor }}
            >
              {ICON_SEARCH}
            </button>
            <Link
              href="/login"
              onClick={(e) => {
                e.preventDefault();
                closeAll();
                router.push('/login');
              }}
              aria-label="Account"
              className={`relative w-[44px] h-[44px] rounded-sm flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 transition-colors ${scrolled ? 'hover:bg-[#0B0B0C]/10' : 'hover:bg-[#FFFFFF]/10'}`}
              style={{ color: text, textDecoration: 'none', borderColor: 'transparent', outlineColor }}
            >
              {ICON_ACCOUNT}
            </Link>
            <button
              ref={popoverTriggerRef}
              type="button"
              onClick={togglePopover}
              aria-label="Quick actions"
              aria-haspopup="true"
              aria-expanded={popoverOpen}
              className={`relative w-[44px] h-[44px] rounded-sm flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 transition-colors ${scrolled ? 'hover:bg-[#0B0B0C]/10' : 'hover:bg-[#FFFFFF]/10'}`}
              style={{ color: text, borderColor: 'transparent', outlineColor }}
            >
              {ICON_PLUS}
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <MenuOverlay
          open={menuOpen}
          onClose={() => setMenuOpen(false)}
          items={menuItems}
          joinLabel={joinLabel}
          joinHref={joinHref}
          scrolled={scrolled}
        />
      )}
      {searchOpen && (
        <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} scrolled={scrolled} />
      )}
      {popoverOpen && (
        <QuickActionsPopover
          open={popoverOpen}
          onClose={() => setPopoverOpen(false)}
          scrolled={scrolled}
        />
      )}
    </>
  );
}
