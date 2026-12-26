"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { gsap, useGSAP } from "@/lib/gsap";
import { useRouter, useSearchParams } from "next/navigation";
import { usePathname } from "next/navigation";
import Image from "next/image";

import { getJournalCover } from "@/lib/images";
import { getFrontpageJournal } from "@/lib/data";
import { REVEAL_EASE, VIEWPORT_ONCE } from "./motion";

const CATEGORY_COLORS: Record<string, string> = {
  Brands: "var(--saffron)",
  Creators: "var(--rose)",
  Editors: "var(--teal)",
  Compliance: "var(--indigo)",
};

const CATEGORY_GLOWS: Record<string, string> = {
  Brands: "var(--glow-saffron)",
  Creators: "var(--glow-rose)",
  Editors: "var(--glow-teal)",
  Compliance: "var(--glow-indigo)",
};

const CATEGORIES = ["All", "Brands", "Creators", "Editors", "Compliance"] as const;

interface JournalCardProps {
  note: any;
  catColor: string;
  openNote: (note: any) => void;
  index: number;
  reducedMotion: boolean;
}

function JournalCard({
  note,
  catColor,
  openNote,
  index,
  reducedMotion,
}: JournalCardProps) {
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  // Catch images that finished loading before hydration
  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setLoaded(true);
    }
  }, []);

  const imageSrc = getJournalCover(note.category);

  return (
    <motion.article
      key={note.id}
      className="fw-journal-card"
      initial={reducedMotion ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT_ONCE}
      transition={{
        duration: 0.5,
        delay: reducedMotion ? 0 : Math.min(index * 0.06, 0.3),
        ease: REVEAL_EASE,
      }}
      style={{
        "--journal-glow": CATEGORY_GLOWS[note.category] ?? "var(--glow-indigo)",
      } as React.CSSProperties}
      onClick={() => openNote(note)}
      onKeyDown={(e) => { if (e.key === "Enter") openNote(note); }}
      role="button"
      tabIndex={0}
      aria-label={`Read note: ${note.title}`}
    >
      <div
        className="fw-journal-cover-wrapper"
        style={{
          background: `linear-gradient(135deg, ${catColor}, rgba(14, 18, 48, 0.6))`,
        }}
      >
        <Image
          ref={imgRef}
          src={imageSrc}
          alt=""
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
          loading="lazy"
          unoptimized
          className={`fw-journal-cover-img ${loaded ? "fw-journal-cover-img--loaded" : ""}`}
          onLoad={() => setLoaded(true)}
          style={{ objectFit: "cover", opacity: loaded ? 1 : 0 }}
        />
        <div
          className="fw-journal-cover-initials"
          aria-hidden="true"
        >
          {note.title.slice(0, 2).toUpperCase()}
        </div>
        <div
          className="fw-journal-cover-tint"
          style={{ backgroundColor: `${catColor}` }}
          aria-hidden="true"
        />
      </div>
      <div className="fw-journal-body">
        <div className="fw-journal-meta">
          <p
            className="fw-journal-category"
            style={{
              color: catColor,
              borderColor: `rgba(247, 243, 236, 0.35)`,
              backgroundColor: "rgba(247, 243, 236, 0.08)",
            }}
          >
            {note.category}
          </p>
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
    </motion.article>
  );
}

export default function Journal() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const reducedMotion = useReducedMotion() ?? false;

  const [filter, setFilter] = useState<typeof CATEGORIES[number]>("All");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [currentNote, setCurrentNote] = useState<any>(null);
  const [allNotes, setAllNotes] = useState<any[]>([]);
  const backdropRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (reducedMotion) return;
      gsap.from(".gsap-journal-heading", {
        y: 36,
        opacity: 0,
        duration: 0.75,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".gsap-journal-heading",
          start: "top 80%",
          toggleActions: "play none none reverse",
        },
      });
    },
    { scope: sectionRef, dependencies: [reducedMotion] }
  );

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
    <section ref={sectionRef} id="journal" className="fw-journal fw-journal-cream">
      <div className="fw-journal-section-head gsap-journal-heading">
        <span className="fw-eyebrow">From the journal</span>
        <h2 className="fw-section-title">Notes for Indian creators &amp; brands</h2>
      </div>

      <motion.div
        className="fw-journal-filter"
        initial={reducedMotion ? false : { opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={VIEWPORT_ONCE}
        transition={{ duration: 0.5, delay: reducedMotion ? 0 : 0.08, ease: REVEAL_EASE }}
      >
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            className="fw-journal-filter-btn"
            aria-selected={filter === cat}
            onClick={() => setFilter(cat)}
            style={{
              color: CATEGORY_COLORS[cat] || "var(--bronze)",
              borderColor: `rgba(247, 243, 236, 0.35)`,
            }}
          >
            {cat}
          </button>
        ))}
      </motion.div>

      <div className="fw-journal-grid">
        {filteredNotes.map((note, idx) => {
          const catColor = CATEGORY_COLORS[note.category] || "var(--saffron)";
          return (
            <JournalCard
              key={note.id}
              note={note}
              catColor={catColor}
              openNote={openNote}
              index={idx}
              reducedMotion={reducedMotion}
            />
          );
        })}
      </div>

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
                <p
                  className="fw-sheet-category"
                  style={{
                    color: CATEGORY_COLORS[currentNote.category] || "var(--saffron)",
                  }}
                >
                  {currentNote.category}
                </p>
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
