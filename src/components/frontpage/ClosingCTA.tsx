"use client";

import { useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { gsap, useGSAP } from "@/lib/gsap";

import { IMAGES } from "@/lib/images";
import { VIEWPORT_ONCE, staggerContainer, staggerItem } from "./motion";

export default function ClosingCTA() {
  const reducedMotion = useReducedMotion() ?? false;
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (reducedMotion) return;
      gsap.from(".gsap-closing-heading", {
        y: 36,
        opacity: 0,
        duration: 0.75,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".gsap-closing-heading",
          start: "top 80%",
          toggleActions: "play none none reverse",
        },
      });
    },
    { scope: sectionRef, dependencies: [reducedMotion] }
  );

  return (
    <section ref={sectionRef} id="join" className="fw-closing-cta">
      <div className="fw-cta-bg">
        <Image
          src={IMAGES.closingSea}
          alt="Sea horizon closing background"
          fill
          sizes="100vw"
          priority
          unoptimized
          aria-hidden="true"
          className="fw-cta-poster"
        />
        <div className="fw-cta-overlay" aria-hidden="true" />
        <div className="fw-cta-grain" aria-hidden="true" />
      </div>

      <motion.div
        className="fw-cta-content"
        variants={reducedMotion ? undefined : staggerContainer}
        initial={reducedMotion ? false : "hidden"}
        whileInView="visible"
        viewport={VIEWPORT_ONCE}
      >
        <motion.span
          className="fw-cta-eyebrow"
          variants={reducedMotion ? undefined : staggerItem}
        >
          Begin your story.
        </motion.span>
        <h1 className="fw-cta-headline gsap-closing-heading">
          Begin your story.
        </h1>
        <motion.p
          className="fw-cta-support"
          variants={reducedMotion ? undefined : staggerItem}
        >
          Join Influzworld to connect with vetted editors, launch 48-hour
          managed campaigns, and get paid with GST/TDS-compliant invoicing.
        </motion.p>

        <motion.div
          className="fw-cta-beam-wrap"
          variants={reducedMotion ? undefined : staggerItem}
        >
          <span className="fw-cta-beam-ring" aria-hidden="true" />
          <a href="/auth" className="fw-cta-join">
            <span>Join Influzworld</span>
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
          </a>
        </motion.div>

        <motion.a
          href="/campaigns"
          className="fw-cta-browse"
          variants={reducedMotion ? undefined : staggerItem}
        >
          Browse campaigns
        </motion.a>
      </motion.div>
    </section>
  );
}
