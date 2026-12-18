"use client";

import { motion } from "framer-motion";
import { getFrontpageBrands, getFrontpageCreators } from "@/lib/data";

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

  const marqueeItems = [...brands, ...brands];

  return (
    <motion.section
      id="brands"
      className="fw-brands fw-brands-cream"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0, transition: { duration: 0.6 } }}
      viewport={{ once: true }}
    >
      <div className="fw-section-head">
        <span className="fw-eyebrow">Trusted by Indian brands</span>
        <h2 className="fw-section-title">Brands that grow with us</h2>
      </div>

      <div className="fw-marquee" aria-label="Brand wordmarks">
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
      </div>

      <div className="fw-audience-cards">
        {AUDIENCE_CARDS.map((card) => (
          <article key={card.title} className="fw-audience-card">
            <h3 className="fw-audience-title">{card.title}</h3>
            <ul className="fw-audience-list">
              {card.benefits.map((benefit, i) => (
                <li key={i}>{benefit}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>

      <div className="fw-numbers-band">
        <div className="fw-numbers-grid">
          <div className="fw-number-item">
            <span className="fw-number-value">48h</span>
            <p className="fw-number-label">managed edit turnaround</p>
          </div>
          <div className="fw-number-item">
            <span className="fw-number-value">20%</span>
            <p className="fw-number-label">platform fee on managed campaigns</p>
          </div>
          <div className="fw-number-item">
            <span className="fw-number-value">₹0</span>
            <p className="fw-number-label">paid out in demo (escrow-backed)</p>
          </div>
          <div className="fw-number-item">
            <span className="fw-number-value">{brands.length}</span>
            <p className="fw-number-label">campaigns completed</p>
          </div>
          <div className="fw-number-item">
            <span className="fw-number-value">{getFrontpageBrands().length + getFrontpageCreators().length}</span>
            <p className="fw-number-label">creators &amp; editors onboarded</p>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
