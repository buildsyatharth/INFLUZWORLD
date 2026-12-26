"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { gsap, useGSAP } from "@/lib/gsap";

import { formatINRCompact } from "@/lib/format";
import { getFrontpageCampaigns } from "@/lib/data";
import {
  VIEWPORT_ONCE,
  staggerContainer,
  staggerItem,
} from "./motion";

const NICHE_COLORS: Record<string, string> = {
  Textiles: "var(--saffron)",
  Fintech: "var(--teal)",
  Beverages: "var(--terracotta)",
  Beauty: "var(--rose)",
  "Personal Care": "var(--emerald)",
  Tea: "var(--indigo)",
};

const NICHE_GLOWS: Record<string, string> = {
  Textiles: "rgb(var(--glow-saffron))",
  Fintech: "rgb(var(--glow-teal))",
  Beverages: "rgb(var(--glow-terracotta))",
  Beauty: "rgb(var(--glow-rose))",
  "Personal Care": "rgb(var(--glow-emerald))",
  Tea: "rgb(var(--glow-indigo))",
};

const NUMBER_COLORS: Record<string, string> = {
  "01": "var(--saffron)",
  "02": "var(--teal)",
  "03": "var(--rose)",
};

const VALUE_CARDS = [
  {
    number: "01",
    title: "48-hour managed edit",
    body: "Raw footage to final cut in 48 hours, with timestamped review loops and vetted editors.",
  },
  {
    number: "02",
    title: "Escrow-backed payouts",
    body: "Brand funds are held in escrow and released only when the final cut is approved.",
  },
  {
    number: "03",
    title: "GST/TDS-compliant invoicing",
    body: "Every payout comes with GST/TDS-compliant invoices for Indian brands and creators.",
  },
];

export default function DiscoverMore() {
  const campaigns = getFrontpageCampaigns();
  const reducedMotion = useReducedMotion() ?? false;
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (reducedMotion) return;

      gsap.from(".gsap-discover-heading", {
        y: 36,
        opacity: 0,
        duration: 0.75,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".gsap-discover-heading",
          start: "top 80%",
          toggleActions: "play none none reverse",
        },
      });

      gsap.from(".fw-value-card", {
        y: 36,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        stagger: 0.12,
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".fw-value-grid",
          start: "top 80%",
          toggleActions: "play none none reverse",
        },
      });
    },
    { scope: sectionRef, dependencies: [reducedMotion] }
  );

  return (
    <section ref={sectionRef} id="discover-more" className="fw-discover">
      <div className="fw-section-head gsap-discover-heading">
        <span className="fw-eyebrow">Discover more</span>
        <h2 className="fw-section-title">Built for how India creates</h2>
      </div>

      <div className="fw-value-grid">
        {VALUE_CARDS.map((card) => (
          <article key={card.number} className="fw-value-card">
            <span
              className="fw-value-number"
              style={{ color: NUMBER_COLORS[card.number] }}
            >
              {card.number}
            </span>
            <h3 className="fw-value-title">{card.title}</h3>
            <p className="fw-value-body">{card.body}</p>
          </article>
        ))}
      </div>

      <motion.div
        className="fw-campaign-grid"
        variants={reducedMotion ? undefined : staggerContainer}
        initial={reducedMotion ? false : "hidden"}
        whileInView="visible"
        viewport={VIEWPORT_ONCE}
      >
        {campaigns.map((campaign) => {
          const nicheColor = NICHE_COLORS[campaign.niche] || "var(--bronze)";
          const nicheGlow = NICHE_GLOWS[campaign.niche] || "var(--glow-indigo)";
          return (
            <motion.article
              key={campaign.id}
              className="fw-campaign-card"
              variants={reducedMotion ? undefined : staggerItem}
              style={{
                "--campaign-glow": nicheGlow,
                borderTop: `3px solid ${nicheColor}`,
                backgroundColor: "rgba(247, 243, 236, 0.06)",
              } as React.CSSProperties}
            >
              <Link
                href="/campaigns"
                className="fw-campaign-link"
                aria-label={`View the ${campaign.brand} campaign`}
              >
                <h3 className="fw-campaign-brand">{campaign.brand}</h3>
                <p className="fw-campaign-niche">{campaign.niche}</p>
                <p className="fw-campaign-city">{campaign.city}</p>
                <p className="fw-campaign-budget">
                  {formatINRCompact(campaign.budgetInr)}
                </p>
              </Link>
            </motion.article>
          );
        })}
      </motion.div>
    </section>
  );
}
