"use client";

import Link from "next/link";
import { motion } from "framer-motion";

import { formatINRCompact } from "@/lib/format";
import { getFrontpageCampaigns } from "@/lib/data";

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

  return (
    <motion.section
      id="discover-more"
      className="fw-discover"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0, transition: { duration: 0.6 } }}
      viewport={{ once: true }}
    >
      <div className="fw-section-head">
        <span className="fw-eyebrow">Discover more</span>
        <h2 className="fw-section-title">Built for how India creates</h2>
      </div>

      <div className="fw-value-grid">
        {VALUE_CARDS.map((card, i) => (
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

      <div className="fw-campaign-grid">
        {campaigns.map((campaign) => {
          const nicheColor = NICHE_COLORS[campaign.niche] || "var(--bronze)";
          const nicheGlow = NICHE_GLOWS[campaign.niche] || "var(--glow-indigo)";
          return (
            <article
              key={campaign.id}
              className="fw-campaign-card"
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
            </article>
          );
        })}
      </div>
    </motion.section>
  );
}
