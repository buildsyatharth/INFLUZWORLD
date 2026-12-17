"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { usePathname } from "next/navigation";

import { getFrontpageJournal } from "@/lib/data";

const CATEGORIES = ["All", "Brands", "Creators", "Editors", "Compliance"] as const;

export default function Journal() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [filter, setFilter] = useState<typeof CATEGORIES[number]>("All");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [currentNote, setCurrentNote] = useState<any>(null);
  const [allNotes, setAllNotes] = useState<any[]>([]);
  const [scrollProgress, setScrollProgress] = useState(0);
  const backdropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setAllNotes(getFrontpageJournal());

    // Init filter from URL hash if present
    const hash = typeof window !== "undefined" ? window.location.hash : "";
    if (hash) {
      const slug = hash.replace("#", "");
      const note = allNotes.find((n) => n.slug === slug);
      if (note) {
        setCurrentNote(note);
        setSheetOpen(true);
      }
    }
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const el = backdropRef.current;
      if (!el || !sheetOpen) return;
      const sheet = el.querySelector(".fw-sheet");
      if (!sheet) return;
      const scrollTop = sheet.scrollTop;
      const maxScroll = sheet.scrollHeight - sheet.clientHeight;
      setScrollProgress(maxScroll > 0 ? scrollTop / maxScroll : 0);
    };
    const sheet = document.querySelector(".fw-sheet");
    if (sheet) {
      sheet.addEventListener("scroll", onScroll, { passive: true });
    }
    return () => {
      if (sheet) sheet.removeEventListener("scroll", onScroll);
    };
  }, [sheetOpen]);

  const filteredNotes = filter === "All"
    ? allNotes
    : allNotes.filter((n) => n.category === filter);

  const openNote = (note: any) => {
    setCurrentNote(note);
    setSheetOpen(true);
    // Update hash without scrolling
    const slug = note.slug;
    if (typeof window !== "undefined" && window.history) {
      window.history.replaceState(null, "", `#journal/${slug}`);
    }
  };

  const closeSheet = () => {
    setSheetOpen(false);
    setCurrentNote(null);
    if (typeof window !== "undefined" && window.history) {
      window.history.replaceState(null, "", pathname);
    }
  };

  const currentIndex = allNotes.findIndex((n) => n.id === currentNote?.id);
  const prevNote = currentIndex > 0 ? allNotes[currentIndex - 1] : null;
  const nextNote = currentIndex < allNotes.length - 1 ? allNotes[currentIndex + 1] : null;

  return (
    <section id="journal" className="fw-journal">
      <div className="fw-journal-section-head">
        <span className="fw-eyebrow">From the journal</span>
        <h2 className="fw-section-title">Notes for Indian creators &amp; brands</h2>
      </div>

      <div className="fw-journal-filter">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            className="fw-journal-filter-btn"
            aria-selected={filter === cat}
            onClick={() => setFilter(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="fw-journal-grid">
        {filteredNotes.map((note) => (
          <article
            key={note.id}
            className="fw-journal-card"
            onClick={() => openNote(note)}
            onKeyDown={(e) => { if (e.key === "Enter") openNote(note); }}
            role="button"
            tabIndex={0}
            aria-label={`Read note: ${note.title}`}
          >
            <div
              className="fw-journal-cover"
              style={{
                background:
                  "linear-gradient(135deg, rgba(176, 137, 104, 0.45), rgba(11, 11, 12, 0.6))",
              }}
              aria-hidden="true"
            >
              {note.title.slice(0, 2).toUpperCase()}
            </div>
            <div className="fw-journal-body">
              <div className="fw-journal-meta">
                <p className="fw-journal-category">{note.category}</p>
                <p className="fw-journal-date">{note.date}</p>
                <p className="fw-journal-reading">{note.readingTime}</p>
              </div>
              <h3 className="fw-journal-title">{note.title}</h3>
              <p className="fw-journal-excerpt">{note.excerpt}</p>
              <button
                className="fw-journal-read-btn"
                onClick={(e) => { e.stopPropagation(); openNote(note); }}
              >
                Read note
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12h14" /><path d="M12 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Reading progress bar */}
      <div
        className={`fw-reading-progress ${sheetOpen ? "fw-sheet-open" : ""}`}
        style={{ transform: `scaleX(${scrollProgress})` }}
        aria-hidden="true"
      />

      {/* Sheet */}
      <div
        ref={backdropRef}
        className={`fw-sheet-backdrop ${sheetOpen ? "fw-sheet-backdrop--open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Journal note"
        onClick={closeSheet}
      >
        <div
          className={`fw-sheet ${sheetOpen ? "fw-sheet--open" : ""}`}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            className="fw-sheet-close"
            onClick={closeSheet}
            aria-label="Close note"
          >
            ×
          </button>

          {currentNote && (
            <>
              <div className="fw-sheet-header">
                <p className="fw-sheet-category">{currentNote.category}</p>
              </div>
              <h1 className="fw-sheet-title">{currentNote.title}</h1>
              <div className="fw-sheet-meta">
                <p className="fw-sheet-date">{currentNote.date}</p>
                <p className="fw-sheet-reading">{currentNote.readingTime}</p>
              </div>
              <div className="fw-sheet-body">
                {currentNote.body.split("\n\n").map((para: string, i: number) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
              <div className="fw-sheet-nav">
                {prevNote && (
                  <button
                    className="fw-sheet-nav-btn"
                    onClick={(e) => { e.stopPropagation(); openNote(prevNote); }}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M15 18l-6-6 6-6" />
                    </svg>
                    Previous
                  </button>
                )}
                {nextNote && (
                  <button
                    className="fw-sheet-nav-btn"
                    onClick={(e) => { e.stopPropagation(); openNote(nextNote); }}
                  >
                    Next
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M9 18l6-6-6-6" />
                    </svg>
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
