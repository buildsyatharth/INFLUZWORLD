"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { getFrontpageBrands, getFrontpageCampaigns, getFrontpageCreators, getFrontpageEditors, getFrontpageJournal } from "@/lib/data";

export default function FrontpageHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Array<{ type: string; title: string; meta: string; href: string; initials: string }>>([]);
  const headerRef = useRef<HTMLDivElement>(null);

  // Load searchable data once
  const creators = getFrontpageCreators();
  const editors = getFrontpageEditors();
  const brands = getFrontpageBrands();
  const campaigns = getFrontpageCampaigns();
  const journal = getFrontpageJournal();

  const allSearchables = useMemo(() => {
    const items: Array<{ type: string; title: string; meta: string; href: string; initials: string }> = [];
    creators.forEach((c) => {
      items.push({ type: "Creator", title: c.name, meta: `${c.city} · ${c.role}`, href: "#", initials: c.initials });
    });
    editors.forEach((e) => {
      items.push({ type: "Editor", title: e.name, meta: `${e.city} · ${e.role}`, href: "#", initials: e.initials });
    });
    campaigns.forEach((c) => {
      items.push({ type: "Campaign", title: c.brand, meta: `${c.city} · ${c.niche}`, href: "/campaigns", initials: c.brand.slice(0, 2).toUpperCase() });
    });
    journal.forEach((j) => {
      items.push({ type: "Journal", title: j.title, meta: j.category, href: `#journal/${j.slug}`, initials: j.title.slice(0, 2).toUpperCase() });
    });
    return items;
  }, [creators, editors, campaigns, journal]);

  const filteredResults = allSearchables.filter((item) =>
    item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.meta.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Scroll handling: hide on scroll down, show on scroll up; scrolled state after 80px
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        setScrolled(y > 80);
        if (y > lastScrollY && y > 100) {
          setHidden(true);
        } else if (y < lastScrollY) {
          setHidden(false);
        }
        setLastScrollY(y);
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [lastScrollY]);

  const toggleMenu = useCallback(() => setMenuOpen((prev) => !prev), []);
  const toggleSearch = useCallback(() => setSearchOpen((prev) => !prev), []);
  const togglePopover = useCallback(() => setPopoverOpen((prev) => !prev), []);
  const closeAll = useCallback(() => {
    setMenuOpen(false);
    setSearchOpen(false);
    setPopoverOpen(false);
  }, []);

  // Close overlays on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAll();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [closeAll]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const icons = {
    menu: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 6h18" /><path d="M3 12h18" /><path d="M3 18h18" />
      </svg>
    ),
    close: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M18 6L6 18" /><path d="M6 6l12 12" />
      </svg>
    ),
    search: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="11" cy="11" r="8" /><path d="m21 21 -4.3 -4.3" />
      </svg>
    ),
    account: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M19 21v-2a4 4 0 0 0 -4 -4H9a4 4 0 0 0 -4 4v2" /><circle cx="12" cy="7" r="4" />
      </svg>
    ),
    plus: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
      </svg>
    ),
  };

  return (
    <header
      ref={headerRef}
      className={`fw-header ${scrolled ? "fw-header--scrolled" : ""} ${hidden ? "fw-header--hidden" : ""} fw-header-transition`}
      aria-label="Main navigation"
    >
      <div className="fw-header-inner mx-auto w-full max-w-[1400px] px-5 md:px-8 h-[var(--header-h)] grid grid-cols-[1fr_auto_1fr] items-center">
        {/* Left: menu button */}
        <div className="fw-header-left">
          <button
            type="button"
            className="fw-icon-btn"
            onClick={toggleMenu}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? icons.close : icons.menu}
          </button>
        </div>

        {/* Center: wordmark */}
        <div className="fw-header-center">
          <h2 className="fw-wordmark" aria-label="Influzworld">
            INFLUZWORLD
          </h2>
          <span className="fw-tagline">Where talent meets brands</span>
        </div>

        {/* Right: action icons */}
        <div className="fw-header-right">
          <button
            type="button"
            className="fw-icon-btn"
            onClick={toggleSearch}
            aria-label={searchOpen ? "Close search" : "Open search"}
            aria-expanded={searchOpen}
          >
            {icons.search}
          </button>
          <a href="/login" className="fw-icon-btn" aria-label="Account">
            {icons.account}
          </a>
          <button
            type="button"
            className="fw-icon-btn"
            onClick={togglePopover}
            aria-label={popoverOpen ? "Close actions" : "Open actions"}
            aria-expanded={popoverOpen}
          >
            {icons.plus}
          </button>
        </div>
      </div>

      {/* Menu overlay */}
      <div
        className={`fw-menu-overlay ${menuOpen ? "fw-menu-overlay--open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Main menu"
      >
        <button
          type="button"
          className="fw-menu-close"
          onClick={toggleMenu}
          aria-label="Close menu"
        >
          {icons.close}
        </button>
        <nav className="fw-menu-nav" aria-label="Site navigation">
          {[
            { label: "Creators", href: "#creators" },
            { label: "Editors", href: "#editors" },
            { label: "Brands", href: "#brands" },
            { label: "How it works", href: "#how-it-works" },
            { label: "About", href: "#about" },
          ].map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="fw-menu-link"
              onClick={closeAll}
              onKeyDown={(e) => {
                if (e.key === "Enter") closeAll();
              }}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <div className="fw-menu-join">
          <a
            href="/signup"
            className="fw-menu-join-btn"
            onClick={closeAll}
          >
            Join Influzworld
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14" /><path d="M12 5l7 7-7 7" />
            </svg>
          </a>
        </div>
      </div>

      {/* Search overlay */}
      <div
        className={`fw-search-overlay ${searchOpen ? "fw-search-overlay--open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Search"
      >
        <button
          type="button"
          className="fw-menu-close"
          onClick={toggleSearch}
          aria-label="Close search"
        >
          {icons.close}
        </button>
        <input
          type="search"
          className="fw-search-input"
          placeholder="Search creators, editors, campaigns, journal…"
          value={searchQuery}
          onChange={handleSearchChange}
          autoFocus
          aria-label="Search"
        />
        <div className="fw-search-results" aria-label="Search results">
          {filteredResults.map((item, i) => (
            <a
              key={i}
              href={item.href}
              className="fw-search-result"
              onClick={closeAll}
            >
              <div className="fw-search-result-initials">{item.initials}</div>
              <div className="fw-search-result-info">
                <p className="fw-search-result-title">{item.title}</p>
                <p className="fw-search-result-meta">{item.type} · {item.meta}</p>
              </div>
            </a>
          ))}
          {searchQuery && filteredResults.length === 0 && (
            <div className="fw-search-result" style={{ cursor: "default", opacity: 0.6 }}>
              <div className="fw-search-result-info">
                <p className="fw-search-result-title">No results found</p>
                <p className="fw-search-result-meta">Try another keyword</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Plus popover */}
      <div
        className={`fw-popover ${popoverOpen ? "fw-popover--open" : ""}`}
        role="menu"
        aria-label="Actions"
      >
        <a
          href="/signup"
          className="fw-popover-item"
          onClick={closeAll}
          onKeyDown={(e) => { if (e.key === "Enter") closeAll(); }}
        >
          {icons.plus}
          <span className="fw-popover-label">Join Influzworld</span>
        </a>
        <a
          href="/campaigns"
          className="fw-popover-item"
          onClick={closeAll}
          onKeyDown={(e) => { if (e.key === "Enter") closeAll(); }}
        >
          {icons.plus}
          <span className="fw-popover-label">Post a brief</span>
        </a>
        <a
          href="/signup?role=editor"
          className="fw-popover-item"
          onClick={closeAll}
          onKeyDown={(e) => { if (e.key === "Enter") closeAll(); }}
        >
          {icons.plus}
          <span className="fw-popover-label">Become an editor</span>
        </a>
      </div>
    </header>
  );
}
