"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";

import "@/components/home/site-header.css";

import MenuOverlay from "@/components/header/MenuOverlay";
import SearchOverlay from "@/components/header/SearchOverlay";
import QuickActionsPopover from "@/components/header/QuickActionsPopover";
import {
  ICON_MENU,
  ICON_SEARCH,
  ICON_ACCOUNT,
  ICON_PLUS,
  ICON_CLOSE,
} from "@/components/header/icons";

const MENU_ITEMS = [
  { label: "Home", href: "/" },
  { label: "Brand Dashboard", href: "/dashboard/brand" },
  { label: "Production Studio", href: "/dashboard/studio" },
  { label: "Escrow & Payouts", href: "/dashboard/escrow" },
];

const ICON_MENU_EL = (
  <svg width="24" height="24" viewBox="0 0 24 24">
    <path d="M3 12h18M3 6h18M3 18h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const ICON_CLOSE_EL = (
  <svg width="24" height="24" viewBox="0 0 24 24">
    <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const ICON_SEARCH_EL = (
  <svg width="20" height="20" viewBox="0 0 24 24">
    <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2" fill="none" />
    <path d="M21 21l-4.3-4.3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const ICON_ACCOUNT_EL = (
  <svg width="20" height="20" viewBox="0 0 24 24">
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="2" fill="none" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M16 3.13A4 4 0 0 1 20.5 7M16 21v-2a4 4 0 0 0-3-3.87" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ICON_PLUS_EL = (
  <svg width="20" height="20" viewBox="0 0 24 24">
    <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export default function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [lastScrollY, setLastScrollY] = useState(0);

  const anyOpen = menuOpen || searchOpen || popoverOpen;

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        setScrolled(y > 80);
        if (!anyOpen) {
          if (y > lastScrollY && y > 120) {
            setHidden(true);
          } else if (y < lastScrollY) {
            setHidden(false);
          }
        }
        setLastScrollY(y);
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [lastScrollY, anyOpen]);

  useEffect(() => {
    document.body.style.overflow = anyOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [anyOpen]);

  const closeAll = useCallback(() => {
    setMenuOpen(false);
    setSearchOpen(false);
    setPopoverOpen(false);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAll();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [closeAll]);

  const toggleMenu = useCallback(() => {
    setSearchOpen(false);
    setPopoverOpen(false);
    setMenuOpen((prev) => !prev);
  }, []);

  const toggleSearch = useCallback(() => {
    setMenuOpen(false);
    setPopoverOpen(false);
    setSearchOpen((prev) => !prev);
  }, []);

  const togglePopover = useCallback(() => {
    setMenuOpen(false);
    setSearchOpen(false);
    setPopoverOpen((prev) => !prev);
  }, []);

  const headerClasses = [
    "site-header",
    scrolled ? "site-header--scrolled" : "",
    hidden ? "site-header--hidden" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <header className={headerClasses} aria-label="Main navigation">
        <div className="site-header__inner">
          <div className="site-header__side site-header__side--left">
            <button
              type="button"
              className="site-header__icon-btn"
              onClick={toggleMenu}
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={menuOpen}
            >
              {menuOpen ? ICON_CLOSE_EL : ICON_MENU_EL}
            </button>
          </div>

          <a className="site-header__brand" href="/" onClick={closeAll}>
            <span className="site-header__wordmark">INFLUZWORLD</span>
            <span className="site-header__tagline">
              Where talent meets brands
            </span>
          </a>

          <div className="site-header__side site-header__side--right">
            <button
              type="button"
              className="site-header__icon-btn"
              onClick={toggleSearch}
              aria-label={searchOpen ? "Close search" : "Open search"}
              aria-expanded={searchOpen}
            >
              {ICON_SEARCH_EL}
            </button>
            <Link
              href="/login"
              className="site-header__icon-btn"
              onClick={closeAll}
              aria-label="Account"
            >
              {ICON_ACCOUNT_EL}
            </Link>
            <button
              type="button"
              className="site-header__icon-btn"
              onClick={togglePopover}
              aria-label={popoverOpen ? "Close actions" : "Open actions"}
              aria-expanded={popoverOpen}
            >
              {ICON_PLUS_EL}
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <MenuOverlay
          open={menuOpen}
          onClose={() => setMenuOpen(false)}
          items={MENU_ITEMS}
          joinLabel="Join Influzworld"
          joinHref="/signup"
          scrolled={scrolled}
        />
      )}
      {searchOpen && (
        <SearchOverlay
          open={searchOpen}
          onClose={() => setSearchOpen(false)}
          scrolled={scrolled}
        />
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