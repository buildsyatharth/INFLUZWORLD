"use client";

import { motion } from "framer-motion";
import Image from "next/image";

import { IMAGES } from "@/lib/images";

export default function ClosingCTA() {
  return (
    <motion.section
      id="join"
      className="fw-closing-cta"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0, transition: { duration: 0.6 } }}
      viewport={{ once: true }}
    >
      <div className="fw-cta-bg">
        <Image
                  src={IMAGES.closingSea}
                  alt="Sea horizon closing background"
                  fill
                  sizes="100vw"
                  priority
                  aria-hidden="true"
                  className="fw-cta-poster"
                />
        <div className="fw-cta-overlay" aria-hidden="true" />
        <div className="fw-cta-grain" aria-hidden="true" />
      </div>

      <div className="fw-cta-content">
        <span className="fw-cta-eyebrow">Begin your story.</span>
        <h1 className="fw-cta-headline">Begin your story.</h1>
        <p className="fw-cta-support">
          Join Influzworld to connect with vetted editors, launch 48-hour
          managed campaigns, and get paid with GST/TDS-compliant invoicing.
        </p>

        <a
          href="/auth"
          className="fw-cta-join"
        >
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

        <a href="/campaigns" className="fw-cta-browse">
          Browse campaigns
        </a>
      </div>
    </motion.section>
  );
}
