"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";

import { getHome } from "@/lib/data";
import { type Link as HomeLink } from "@/types/home";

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

import "@/components/home/site-header.css";

export default function SiteHeader() {
  const home = getHome();
  const menuItems: HomeLink[] = home.menu;
  const joinLabel = home.closingCta.button.label;
  const joinHref = home.closingCta.button.to;

  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const lastScrollYRef = useRef(0);

  const anyOpen = menuOpen || searchOpen || popoverOpen;

  const closeAll = useCallback(() => {
    setMenuOpen(false);
    setSearchOpen(false);
    setPopoverOpen(false);
  }, []);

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

  // Scroll handling: scrolled after 80px; hide on scroll down after 120px,
  // show on scroll up; always visible while an overlay is open.
  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        const lastY = lastScrollYRef.current;
        setScrolled(y > 80);
        if (!anyOpen) {
          if (y > lastY && y > 120) {
            setHidden(true);
          } else if (y < lastY) {
            setHidden(false);
          }
        }
        lastScrollYRef.current = y;
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [anyOpen]);

  // Lock body scroll while any overlay is open.
  useEffect(() => {
    document.body.style.overflow = anyOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [anyOpen]);

  // Close overlays on Escape.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAll();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [closeAll]);

  return (
    <>
      <header
        className={`site-header ${
          scrolled ? "site-header--scrolled" : ""
        } ${hidden ? "site-header--hidden" : ""}`}
        aria-label="Main navigation"
      >
        <div className="site-header__inner">
          <div className="site-header__side site-header__side--left">
            <button
              type="button"
              className="site-header__icon-btn"
              onClick={toggleMenu}
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={menuOpen}
            >
              {menuOpen ? ICON_CLOSE : ICON_MENU}
            </button>
          </div>

          <a
            className="site-header__brand"
            href="/"
            onClick={closeAll}
          >
            <span className="site-header__wordmark">INFLUZWORLD</span>
            <span className="site-header__tagline">Where talent meets brands</span>
          </a>

          <div className="site-header__side site-header__side--right">
            <button
              type="button"
              className="site-header__icon-btn"
              onClick={toggleSearch}
              aria-label={searchOpen ? "Close search" : "Open search"}
              aria-expanded={searchOpen}
            >
              {ICON_SEARCH}
            </button>
            <Link
              href="/login"
              className="site-header__icon-btn"
              onClick={closeAll}
              aria-label="Account"
            >
              {ICON_ACCOUNT}
            </Link>
            <button
              type="button"
              className="site-header__icon-btn"
              onClick={togglePopover}
              aria-label={popoverOpen ? "Close actions" : "Open actions"}
              aria-expanded={popoverOpen}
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