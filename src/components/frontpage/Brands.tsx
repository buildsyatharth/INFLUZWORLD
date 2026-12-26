"use client";

import { useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { gsap, useGSAP } from "@/lib/gsap";
import { getFrontpageBrands, getFrontpageCreators } from "@/lib/data";
import {
  REVEAL_EASE,
  VIEWPORT_ONCE,
  staggerContainer,
  staggerItem,
} from "./motion";

const BRAND_COLORS: Record<string, string> = {
  "NorthEast Weaves": "var(--saffron)",
  "RupeeWise Fintech": "var(--teal)",
  "Chai Tapri Co.": "var(--terracotta)",
  "Saffron Skincare": "var(--rose)",
  "NeemTree Personal Care": "var(--emerald)",
  "Darjeeling Dreams": "var(--indigo)",
};

const AUDIENCE_CARDS = [
  {
    title: "Creators",
    benefits: ["10K–100K follower tier", "Indian cities & languages", "48-hour managed edits"],
  },
  {
    title: "Editors",
    benefits: ["Vetted professionals", "Timestamped review loops", "48-hour turnaround"],
  },
  {
    title: "Brands",
    benefits: ["Escrow-backed payouts", "GST/TDS-compliant invoicing", "Campaign briefs"],
  },
  {
    title: "Specialists",
    benefits: ["Motion graphics", "Colour grading", "Sound design"],
  },
];

export default function Brands() {
  const brands = getFrontpageBrands();
  const reducedMotion = useReducedMotion() ?? false;
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (reducedMotion) return;
      gsap.from(".gsap-brands-heading", {
        y: 36,
        opacity: 0,
        duration: 0.75,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".gsap-brands-heading",
          start: "top 80%",
          toggleActions: "play none none reverse",
        },
      });
    },
    { scope: sectionRef, dependencies: [reducedMotion] }
  );

  const marqueeItems = [...brands, ...brands];

  return (
    <section ref={sectionRef} id="brands" className="fw-brands fw-brands-cream">
      <div className="fw-section-head gsap-brands-heading">
        <span className="fw-eyebrow">Trusted by Indian brands</span>
        <h2 className="fw-section-title">Brands that grow with us</h2>
      </div>

      <motion.div
        className="fw-marquee"
        aria-label="Brand wordmarks"
        initial={reducedMotion ? false : { opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={VIEWPORT_ONCE}
        transition={{ duration: 0.7, ease: REVEAL_EASE }}
      >
        <div className="fw-marquee-track">
          {marqueeItems.map((brand, i) => {
            const brandColor = BRAND_COLORS[brand.name] || "var(--bronze)";
            return (
              <span
                key={`${brand.id}-${i}`}
                className="fw-marquee-brand"
                aria-hidden="true"
                style={{ color: brandColor }}
              >
                {brand.name}
              </span>
            );
          })}
        </div>
      </motion.div>

      <motion.div
        className="fw-audience-cards"
        variants={reducedMotion ? undefined : staggerContainer}
        initial={reducedMotion ? false : "hidden"}
        whileInView="visible"
        viewport={VIEWPORT_ONCE}
      >
        {AUDIENCE_CARDS.map((card) => (
          <motion.article
            key={card.title}
            className="fw-audience-card"
            variants={reducedMotion ? undefined : staggerItem}
          >
            <h3 className="fw-audience-title">{card.title}</h3>
            <ul className="fw-audience-list">
              {card.benefits.map((benefit, i) => (
                <li key={i}>{benefit}</li>
              ))}
            </ul>
          </motion.article>
        ))}
      </motion.div>

      <div className="fw-numbers-band">
        <motion.div
          className="fw-numbers-grid"
          variants={reducedMotion ? undefined : staggerContainer}
          initial={reducedMotion ? false : "hidden"}
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
        >
          <motion.div className="fw-number-item" variants={reducedMotion ? undefined : staggerItem}>
            <span className="fw-number-value">48h</span>
            <p className="fw-number-label">managed edit turnaround</p>
          </motion.div>
          <motion.div className="fw-number-item" variants={reducedMotion ? undefined : staggerItem}>
            <span className="fw-number-value">20%</span>
            <p className="fw-number-label">platform fee on managed campaigns</p>
          </motion.div>
          <motion.div className="fw-number-item" variants={reducedMotion ? undefined : staggerItem}>
            <span className="fw-number-value">₹0</span>
            <p className="fw-number-label">paid out in demo (escrow-backed)</p>
          </motion.div>
          <motion.div className="fw-number-item" variants={reducedMotion ? undefined : staggerItem}>
            <span className="fw-number-value">{brands.length}</span>
            <p className="fw-number-label">campaigns completed</p>
          </motion.div>
          <motion.div className="fw-number-item" variants={reducedMotion ? undefined : staggerItem}>
            <span className="fw-number-value">{getFrontpageBrands().length + getFrontpageCreators().length}</span>
            <p className="fw-number-label">creators &amp; editors onboarded</p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
