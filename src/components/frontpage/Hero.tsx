"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { gsap, useGSAP } from "@/lib/gsap";

import { IMAGES } from "@/lib/images";
import RotatingWord from "@/components/home/RotatingWord";

const PAUSE_STORAGE_KEY = "influzworld:hero-paused";

export default function FrontpageHero() {
  const reducedMotion = useSyncExternalStore(
    (onStoreChange) => {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      mq.addEventListener("change", onStoreChange);
      return () => mq.removeEventListener("change", onStoreChange);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );

  const hidden = useSyncExternalStore(
    (onStoreChange) => {
      document.addEventListener("visibilitychange", onStoreChange);
      return () => document.removeEventListener("visibilitychange", onStoreChange);
    },
    () => document.visibilityState === "hidden",
    () => false
  );

  const [hovered, setHovered] = useState(false);
  const [manualPaused, setManualPaused] = useState(() => {
    if (typeof window === "undefined") return false;
    try {
      return sessionStorage.getItem(PAUSE_STORAGE_KEY) === "1";
    } catch {
      return false;
    }
  });
  const [posterFailed, setPosterFailed] = useState(false);

  const posterRef = useRef<HTMLImageElement | null>(null);
  const heroRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const pointerRef = useRef({ x: 0, y: 0 });

  const effectivePaused = manualPaused || reducedMotion || hidden || hovered;

  useGSAP(
    () => {
      if (reducedMotion) return;
      gsap.from(".gsap-hero-reveal", {
        y: 50,
        opacity: 0,
        duration: 0.9,
        ease: "power3.out",
        stagger: 0.12,
        clearProps: "transform",
      });
    },
    { scope: heroRef, dependencies: [reducedMotion] }
  );

  useEffect(() => {
    const img = posterRef.current;
    if (!img || reducedMotion) return;
    const onMove = (e: MouseEvent) => {
      pointerRef.current = {
        x: ((e.clientX / Math.max(window.innerWidth, 1)) - 0.5) * 24,
        y: ((e.clientY / Math.max(window.innerHeight, 1)) - 0.5) * 24,
      };
    };
    const loop = () => {
      if (!effectivePaused) {
        img.style.transform = `translate(${pointerRef.current.x}px, ${pointerRef.current.y}px)`;
        img.style.willChange = "transform";
      }
      rafRef.current = requestAnimationFrame(loop);
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    rafRef.current = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener("mousemove", onMove);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (img) {
        img.style.transform = "";
        img.style.willChange = "";
      }
    };
  }, [effectivePaused, reducedMotion]);

  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    const onEnter = () => setHovered(true);
    const onLeave = () => setHovered(false);
    el.addEventListener("mouseenter", onEnter, { passive: true });
    el.addEventListener("mouseleave", onLeave, { passive: true });
    return () => {
      el.removeEventListener("mouseenter", onEnter);
      el.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  const togglePause = useCallback(() => {
    setManualPaused((prev) => {
      const next = !prev;
      try {
        sessionStorage.setItem(PAUSE_STORAGE_KEY, next ? "1" : "0");
      } catch {
        // sessionStorage unavailable — toggle still works.
      }
      return next;
    });
  }, []);

  const FILM_GRAIN =
    "url(\"data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noise%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.7%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noise)%22 opacity=%220.5%22/%3E%3C/svg%3E\")";

  return (
    <section
      ref={heroRef}
      className={`fw-hero ${effectivePaused ? "fw-hero--paused" : ""}`}
      aria-label="Hero"
    >
      <div className="fw-hero-bg">
        <div className="fw-hero-poster-container">
          <Image
                      ref={posterRef}
                      src={IMAGES.heroMountains}
                      alt="Mountain landscape hero background"
                      fill
                      sizes="100vw"
                      priority
                      aria-hidden="true"
                      className="fw-hero-poster"
                      onError={() => setPosterFailed(true)}
                    />
                    {posterFailed && (
                      <div
                        className="fw-hero-poster--fallback"
                        aria-hidden="true"
                        style={{
                          background:
                            "linear-gradient(to bottom, var(--indigo), var(--rose), var(--saffron))",
                        }}
                      />
                    )}
        </div>
        <div className="fw-hero-overlay" aria-hidden="true" />
        <div className="fw-hero-aurora" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-0 z-[3] overflow-hidden" aria-hidden="true">
          <div className="absolute -left-24 top-1/5 h-[420px] w-[420px] rounded-full bg-[#7973D3]/20 blur-[120px] md:h-[520px] md:w-[520px]" />
          <div className="absolute right-0 top-1/4 h-[380px] w-[380px] rounded-full bg-[#F2C8F7]/15 blur-[130px] md:h-[460px] md:w-[460px]" />
          <div className="absolute -bottom-24 left-1/3 h-[340px] w-[340px] rounded-full bg-[#8CC6C5]/15 blur-[120px] md:h-[420px] md:w-[420px]" />
        </div>
        <div
          className="fw-hero-grain"
          aria-hidden="true"
          style={{ backgroundImage: FILM_GRAIN }}
        />
      </div>

      <div className="fw-hero-content lg:items-start lg:text-left">
        <span className="fw-hero-eyebrow gsap-hero-reveal">Meet the makers</span>
        <h1 className="fw-hero-headline gsap-hero-reveal" id="hero-heading">
          <span className="inline-block">MEET</span>
          <span className="fw-hero-accent-wrap">
            <RotatingWord
              paused={effectivePaused}
              className="text-[length:inherit]"
            />
          </span>
        </h1>

        <p className="fw-hero-subcopy gsap-hero-reveal">
          India&apos;s marketplace connecting creators, vetted editors and brands:
          48-hour managed edits, escrow-backed payouts and GST/TDS-compliant
          invoicing at every step.
        </p>

        <div className="fw-cta-beam-wrap gsap-hero-reveal">
          <span className="fw-cta-beam-ring" aria-hidden="true" />
          <motion.a
            href="/auth"
            className="fw-hero-join"
            whileHover={reducedMotion ? undefined : { scale: 1.03 }}
            whileTap={reducedMotion ? undefined : { scale: 0.98 }}
          >
            <span>Join Influzworld</span>
            <motion.span
              whileHover={{ x: 4 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12h14" />
                <path d="M12 5l7 7-7 7" />
              </svg>
            </motion.span>
          </motion.a>
        </div>

        <a href="/campaigns" className="fw-hero-discover gsap-hero-reveal">
          Discover briefs
        </a>

        <button
          type="button"
          className="fw-hero-scroll gsap-hero-reveal"
          aria-label="Scroll to next section"
        >
          Scroll
          <svg
            aria-hidden="true"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 19V5M5 12l7 7 7-7" />
          </svg>
        </button>
      </div>

      <button
        type="button"
        className="fw-hero-pause"
        onClick={togglePause}
        aria-pressed={manualPaused}
        aria-label={manualPaused ? "Resume word rotation" : "Pause word rotation"}
      >
        {manualPaused ? "Play" : "Pause"}
      </button>
    </section>
  );
}
