"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { gsap, useGSAP } from "@/lib/gsap";

import { getFrontpageCreators, getFrontpageEditors } from "@/lib/data";

const ROLE_COLORS: Record<string, string> = {
  "Video Editor": "var(--teal)",
  Animator: "var(--rose)",
  "Graphic Designer": "var(--saffron)",
  "UI/UX Designer": "var(--indigo)",
  "Content Creator": "var(--emerald)",
};

const ROLE_GLOWS: Record<string, string> = {
  "Video Editor": "var(--glow-teal)",
  Animator: "var(--glow-rose)",
  "Graphic Designer": "var(--glow-saffron)",
  "UI/UX Designer": "var(--glow-indigo)",
  "Content Creator": "var(--glow-emerald)",
};

const CARD_COUNTS = { mobile: 1, tablet: 2, desktop: 3 };

export default function CreatorsEditors() {
  const reducedMotion = useReducedMotion() ?? false;
  const [tab, setTab] = useState<"creators" | "freelancers">("creators");
  const [scrollLeft, setScrollLeft] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedPerson, setSelectedPerson] = useState<any>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const dotsContainerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (reducedMotion) return;

      gsap.from(".gsap-ce-heading", {
        y: 36,
        opacity: 0,
        duration: 0.75,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".gsap-ce-heading",
          start: "top 80%",
          toggleActions: "play none none reverse",
        },
      });

      gsap.from(".fw-talent-card", {
        y: 34,
        opacity: 0,
        duration: 0.75,
        ease: "power3.out",
        stagger: 0.08,
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".fw-ce-wrap",
          start: "top 80%",
          toggleActions: "play none none reverse",
        },
      });
    },
    { scope: sectionRef, dependencies: [reducedMotion] }
  );

  const items = tab === "creators" ? getFrontpageCreators() : getFrontpageEditors();

  // The full-screen menu links to #freelancers. React to the URL hash so the
  // freelancers list is shown and scrolled into view on arrival.
  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.replace(/^#/, "");
      if (hash === "freelancers" || hash === "editors") {
        setTab("freelancers");
      }
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, []);

  useEffect(() => {
    if (tab !== "freelancers") return;
    const hash = window.location.hash.replace(/^#/, "");
    if (hash !== "freelancers" && hash !== "editors") return;
    const frame = requestAnimationFrame(() => {
      document.getElementById("freelancers")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    return () => cancelAnimationFrame(frame);
  }, [tab]);

  // Determine cards per view based on width
  const cardsPerView = useCallback(() => {
    const w = typeof window === "undefined" ? 1024 : window.innerWidth;
    if (w < 768) return CARD_COUNTS.mobile;
    if (w < 1024) return CARD_COUNTS.tablet;
    return CARD_COUNTS.desktop;
  }, []);

  const totalPages = Math.max(1, Math.ceil(items.length / cardsPerView()));

  const scrollByPage = useCallback((dir: number) => {
    const el = rowRef.current;
    if (!el) return;
    const cpv = cardsPerView();
    const cardWidth = el.children[0]?.getBoundingClientRect().width || 300;
    const gap = 24;
    const step = Math.round(cardWidth + gap) * cpv;
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  }, [cardsPerView]);

  const goToPage = useCallback((page: number) => {
    const el = rowRef.current;
    if (!el) return;
    const cpv = cardsPerView();
    const cardWidth = el.children[0]?.getBoundingClientRect().width || 300;
    const gap = 24;
    const step = Math.round(cardWidth + gap) * cpv;
    el.scrollTo({ left: page * step, behavior: "smooth" });
    setActiveIndex(page);
  }, [cardsPerView]);

  useEffect(() => {
    const el = rowRef.current;
    if (!el) return;
    const onScroll = () => {
      const cpv = cardsPerView();
      const cardWidth = el.children[0]?.getBoundingClientRect().width || 300;
      const gap = 24;
      const step = Math.round(cardWidth + gap);
      const page = Math.round(el.scrollLeft / step / cpv);
      setActiveIndex(Math.min(page, totalPages - 1));
      setScrollLeft(el.scrollLeft);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [cardsPerView, totalPages]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") scrollByPage(1);
      if (e.key === "ArrowLeft") scrollByPage(-1);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [scrollByPage]);

  const canPrev = activeIndex > 0;
  const canNext = activeIndex < totalPages - 1;

  const openDialog = (person: any) => {
    setSelectedPerson(person);
    setDialogOpen(true);
  };

  const cardItems = items.map((item, i) => {
    const roleColor = ROLE_COLORS[item.role] || "var(--saffron)";
    const roleGlow = ROLE_GLOWS[item.role] || "var(--glow-saffron)";
    const avatarGradient = item.avatarGradient || "var(--saffron)";
    return (
      <article
        key={item.id}
        role="button"
        tabIndex={0}
        onClick={() => openDialog(item)}
        onKeyDown={(e) => { if (e.key === "Enter") openDialog(item); }}
        className="fw-talent-card"
        style={{ "--role-glow": roleGlow } as React.CSSProperties}
        aria-label={`View profile of ${item.name}`}
      >
        <div
          className="fw-talent-portrait"
          aria-hidden="true"
          style={{ background: avatarGradient }}
        >
          {item.initials}
        </div>
        <span
          className="fw-talent-role"
          style={{ backgroundColor: roleColor }}
        >
          {item.role}
        </span>
        <h3 className="fw-talent-name">{item.name}</h3>
        <p className="fw-talent-city">{item.city}</p>
        <ul className="fw-talent-tags">
          {item.skills.slice(0, 3).map((skill: string) => (
            <li key={skill} className="fw-talent-tag">{skill}</li>
          ))}
        </ul>
        {"followers" in item && (
          <>
            <p className="fw-talent-followers">{item.followers.toLocaleString("en-IN")} followers</p>
            <div className="fw-talent-languages">
              <span className="fw-talent-chip">{item.language}</span>
            </div>
          </>
        )}
      </article>
    );
  });

  return (
    <section
      ref={sectionRef}
      id={tab === "creators" ? "creators" : "freelancers"}
      className="fw-creators-editors"
    >
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="fw-ce-section-head gsap-ce-heading">
          <span className="fw-eyebrow">{tab === "creators" ? "Creators" : "Freelancers"}</span>
          <h2 className="fw-section-title">
            {tab === "creators" ? "Creators & editors" : "Vetted editors"}
          </h2>
        </div>

        <div className="fw-ce-tabs">
          <button
            className="fw-ce-tab"
            aria-selected={tab === "creators"}
            onClick={() => setTab("creators")}
          >
            Creators
          </button>
          <button
            className="fw-ce-tab"
            aria-selected={tab === "freelancers"}
            onClick={() => setTab("freelancers")}
          >
            Freelancers
          </button>
        </div>

        <div className="fw-ce-wrap">
          <button
            type="button"
            className={`fw-ce-arrow fw-ce-arrow--prev ${!canPrev ? "fw-ce-arrow--disabled" : ""}`}
            onClick={() => scrollByPage(-1)}
            disabled={!canPrev}
            aria-label="Previous"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>

          <div ref={rowRef} className="fw-ce-row overflow-hidden" onScroll={() => {}}>
            {cardItems}
          </div>

          <button
            type="button"
            className={`fw-ce-arrow fw-ce-arrow--next ${!canNext ? "fw-ce-arrow--disabled" : ""}`}
            onClick={() => scrollByPage(1)}
            disabled={!canNext}
            aria-label="Next"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        </div>

        <div className="fw-ce-dots">
          {Array.from({ length: totalPages }).map((_, i) => (
            <button
              key={i}
              className="fw-ce-dot"
              aria-current={i === activeIndex ? "true" : undefined}
              onClick={() => goToPage(i)}
            />
          ))}
        </div>
      </div>

      {/* Dialog */}
      <div
        className={`fw-talent-backdrop ${dialogOpen ? "fw-talent-backdrop--open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Talent profile"
        onClick={() => setDialogOpen(false)}
      >
        <div className={`fw-talent-dialog ${dialogOpen ? "fw-talent-dialog--open" : ""}`} onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            className="fw-talent-close"
            onClick={() => setDialogOpen(false)}
            aria-label="Close profile"
          >
            ×
          </button>
          {selectedPerson && (
            <div className="fw-talent-grid">
              <div
                className="fw-talent-image-fallback"
                aria-hidden="true"
                style={{ background: selectedPerson.avatarGradient || "var(--saffron)" }}
              >
                {selectedPerson.initials}
              </div>
              <div className="fw-talent-dialog-content">
                <h2 className="fw-talent-dialog-name">{selectedPerson.name}</h2>
                <p className="fw-talent-dialog-meta">
                  {selectedPerson.city} · {selectedPerson.role} · {selectedPerson.followers.toLocaleString("en-IN")} followers
                </p>
                <p className="fw-talent-dialog-bio">{selectedPerson.bio}</p>
                <ul className="fw-talent-dialog-skills">
                  {selectedPerson.skills.map((skill: string) => (
                    <li key={skill}>{skill}</li>
                  ))}
                </ul>
                <div className="fw-talent-dialog-campaign">
                  <p className="fw-talent-dialog-campaign-title">Recent campaign</p>
                  <p className="fw-talent-dialog-campaign-meta">{selectedPerson.recentCampaign}</p>
                </div>
                <div className="fw-talent-join">
                  <a href="/auth?tab=signup" className="fw-talent-join-btn">
                    Join Influzworld to work with {selectedPerson.name.split(" ")[0]}
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M5 12h14" />
                      <path d="M12 5l7 7-7 7" />
                    </svg>
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
