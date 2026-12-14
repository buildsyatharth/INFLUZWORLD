// src/lib/data.ts — Typed data loaders for the front page data layer.
//
// Every loader reads the derived JSON in src/data/ (produced by
// scripts/seed-home-data.mjs from the original src/data/demo/* JSON, which is
// never overwritten), validates it with a Zod schema from src/types/, and
// throws a readable error on invalid data.
//
//   getHome()  getCreators()  getEditors()  getBrands()
//   getCampaigns()  getJournal()  getReviews()  getStats()
import { z } from "zod";

import homeRaw from "@/data/home.json";
import creatorsRaw from "@/data/creators.json";
import editorsRaw from "@/data/editors.json";
import brandsRaw from "@/data/brands.json";
import campaignsRaw from "@/data/campaigns.json";
import journalRaw from "@/data/journal.json";
import reviewsRaw from "@/data/reviews.json";

import { HomeDataSchema } from "@/types/home";
import { CreatorSchema } from "@/types/creators";
import { EditorSchema } from "@/types/editors";
import { BrandSchema } from "@/types/brands";
import { CampaignSchema } from "@/types/campaigns";
import { JournalEntrySchema } from "@/types/journal";
import { ReviewSchema } from "@/types/reviews";
import { StatsSchema } from "@/types/stats";

export type HomeData = z.infer<typeof HomeDataSchema>;
export type Creator = z.infer<typeof CreatorSchema>;
export type Editor = z.infer<typeof EditorSchema>;
export type Brand = z.infer<typeof BrandSchema>;
export type Campaign = z.infer<typeof CampaignSchema>;
export type JournalEntry = z.infer<typeof JournalEntrySchema>;
export type Review = z.infer<typeof ReviewSchema>;
export type Stats = z.infer<typeof StatsSchema>;

function load<T>(name: string, schema: z.ZodType<T>, raw: unknown): T {
  try {
    return schema.parse(raw);
  } catch (err) {
    if (err instanceof z.ZodError) {
      const issues = err.issues
        .map((issue) => {
          const path = issue.path.length > 0 ? issue.path.join(".") : "<root>";
          return `${path}: ${issue.message}`;
        })
        .join("; ");
      throw new Error(`Invalid front page data in ${name}: ${issues}`);
    }
    throw new Error(
      `Failed to load front page data from ${name}: ${
        err instanceof Error ? err.message : String(err)
      }`,
    );
  }
}

/** Homepage copy: hero, nav, value props, how-it-works, audience panels, stats, CTA, newsletter, footer. */
export function getHome(): HomeData {
  return load("home.json", HomeDataSchema, homeRaw);
}

/** Creator/talent records (micro-creators, Indian cities, ₹ price bands). */
export function getCreators(): Creator[] {
  return load("creators.json", z.array(CreatorSchema), creatorsRaw);
}

/** Vetted editor records with turnaround hours and tools. */
export function getEditors(): Editor[] {
  return load("editors.json", z.array(EditorSchema), editorsRaw);
}

/** Brand records (company, city, ₹ budget band). */
export function getBrands(): Brand[] {
  return load("brands.json", z.array(BrandSchema), brandsRaw);
}

/** Campaign briefs; use status === "open" for public listings. */
export function getCampaigns(): Campaign[] {
  return load("campaigns.json", z.array(CampaignSchema), campaignsRaw);
}

/** Journal notes (dates like "12 Nov 2026"). */
export function getJournal(): JournalEntry[] {
  return load("journal.json", z.array(JournalEntrySchema), journalRaw);
}

/** Review-timeline items with author, role and rating. */
export function getReviews(): Review[] {
  return load("reviews.json", z.array(ReviewSchema), reviewsRaw);
}

/** Aggregated stats band for the homepage. Computed from the derived files. */
export function getStats(): Stats {
  const creators = getCreators();
  const editors = getEditors();
  const brands = getBrands();
  const campaigns = getCampaigns();

  return StatsSchema.parse({
    creators: creators.length,
    editors: editors.length,
    brands: brands.length,
    campaigns: campaigns.length,
    openCampaigns: campaigns.filter((c) => c.status === "open").length,
    managedEditHours: 48,
    microCreatorFollowersMin: 10_000,
    microCreatorFollowersMax: 100_000,
  });
}
