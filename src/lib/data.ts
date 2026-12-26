// src/lib/data.ts — Typed data loaders for the front page data layer.
//
// Every loader reads the derived JSON in src/data/ (produced by
// scripts/seed-home-data.mjs from the original src/data/demo/* JSON, which is
// never overwritten), validates it with a Zod schema from src/types/, and
// throws a readable error on invalid data.
//
//   getHome()  getCreators()  getEditors()  getBrands()
//   getCampaigns()  getJournal()  getStats()
import { z } from "zod";

import homeRaw from "@/data/home.json";
import creatorsRaw from "@/data/creators.json";
import editorsRaw from "@/data/editors.json";
import brandsRaw from "@/data/brands.json";
import campaignsRaw from "@/data/campaigns.json";
import journalRaw from "@/data/journal.json";
import foundersRaw from "@/data/founders.json";

import { HomeDataSchema } from "@/types/home";
import { CreatorSchema } from "@/types/creators";
import { EditorSchema } from "@/types/editors";
import { BrandSchema } from "@/types/brands";
import { CampaignSchema } from "@/types/campaigns";
import { JournalEntrySchema } from "@/types/journal";
import { StatsSchema } from "@/types/stats";
import {
  FrontpageCreatorSchema,
  FrontpageEditorSchema,
  FrontpageBrandSchema,
  FrontpageCampaignSchema,
  FrontpageJournalSchema,
  FrontpageFounderSchema,
} from "@/types/frontpage";

export type HomeData = z.infer<typeof HomeDataSchema>;
export type Creator = z.infer<typeof CreatorSchema>;
export type Editor = z.infer<typeof EditorSchema>;
export type Brand = z.infer<typeof BrandSchema>;
export type Campaign = z.infer<typeof CampaignSchema>;
export type JournalEntry = z.infer<typeof JournalEntrySchema>;
export type Stats = z.infer<typeof StatsSchema>;

export type FrontpageCreator = z.infer<typeof FrontpageCreatorSchema>;
export type FrontpageEditor = z.infer<typeof FrontpageEditorSchema>;
export type FrontpageBrand = z.infer<typeof FrontpageBrandSchema>;
export type FrontpageCampaign = z.infer<typeof FrontpageCampaignSchema>;
export type FrontpageJournal = z.infer<typeof FrontpageJournalSchema>;
export type FrontpageFounder = z.infer<typeof FrontpageFounderSchema>;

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

/** Front page creator records (Indian names, cities, follower tiers 10K-100K). */
export function getFrontpageCreators(): FrontpageCreator[] {
  return load(
    "creators.json",
    z.array(FrontpageCreatorSchema),
    creatorsRaw,
  );
}

/** Front page vetted editor records. */
export function getFrontpageEditors(): FrontpageEditor[] {
  return load(
    "editors.json",
    z.array(FrontpageEditorSchema),
    editorsRaw,
  );
}

/** Front page brand records for the marquee. */
export function getFrontpageBrands(): FrontpageBrand[] {
  return load(
    "brands.json",
    z.array(FrontpageBrandSchema),
    brandsRaw,
  );
}

/** Front page campaign briefs for the Discover grid. */
export function getFrontpageCampaigns(): FrontpageCampaign[] {
  return load(
    "campaigns.json",
    z.array(FrontpageCampaignSchema),
    campaignsRaw,
  );
}

/** Front page journal notes with dates like "12 Nov 2026". */
export function getFrontpageJournal(): FrontpageJournal[] {
  return load(
    "journal.json",
    z.array(FrontpageJournalSchema),
    journalRaw,
  );
}

/** Founders and leadership team for the About strip. */
export function getFounders(): FrontpageFounder[] {
  return load(
    "founders.json",
    z.array(FrontpageFounderSchema),
    foundersRaw,
  );
}

