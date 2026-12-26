// src/types/frontpage.ts — Zod schemas for front page demo data (src/data/*).
// These schemas match the hand-authored JSON used by the landing page sections.
import { z } from "zod";

export const FrontpageCreatorSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(2),
  city: z.string().min(1),
  role: z.string().min(1),
  followers: z.number().int().nonnegative(),
  language: z.string().min(1),
  bio: z.string().min(1),
  skills: z.array(z.string().min(1)).min(1),
  recentCampaign: z.string().min(1),
  turnaround: z.string().min(1),
  initials: z.string().min(1).max(4),
  avatarGradient: z.string().min(1),
});
export type FrontpageCreator = z.infer<typeof FrontpageCreatorSchema>;

export const FrontpageEditorSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(2),
  city: z.string().min(1),
  role: z.string().min(1),
  bio: z.string().min(1),
  skills: z.array(z.string().min(1)).min(1),
  recentCampaign: z.string().min(1),
  turnaround: z.string().min(1),
  initials: z.string().min(1).max(4),
  avatarGradient: z.string().min(1),
  speciality: z.string().min(1),
});
export type FrontpageEditor = z.infer<typeof FrontpageEditorSchema>;

export const FrontpageBrandSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  city: z.string().min(1),
  niche: z.string().min(1),
  budgetInr: z.number().int().nonnegative(),
});
export type FrontpageBrand = z.infer<typeof FrontpageBrandSchema>;

export const FrontpageCampaignSchema = z.object({
  id: z.string().min(1),
  brandId: z.string().min(1),
  brand: z.string().min(1),
  city: z.string().min(1),
  niche: z.string().min(1),
  budgetInr: z.number().int().nonnegative(),
  status: z.string().min(1),
  description: z.string().min(1),
});
export type FrontpageCampaign = z.infer<typeof FrontpageCampaignSchema>;

export const FrontpageJournalSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  category: z.enum(["Brands", "Creators", "Editors", "Compliance"]),
  title: z.string().min(1),
  excerpt: z.string().min(1),
  date: z.string().min(1),
  readingTime: z.string().min(1),
  body: z.string().min(10),
});
export type FrontpageJournal = z.infer<typeof FrontpageJournalSchema>;

export const FrontpageFounderSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(2),
  role: z.string().min(1),
  title: z.string().min(1).optional(),
  initials: z.string().min(1).max(4),
  bio: z.string().min(1),
  avatarGradient: z.string().min(1),
});
export type FrontpageFounder = z.infer<typeof FrontpageFounderSchema>;

export const FormatInrSchema = z.object({
  amount: z.number().int().nonnegative(),
});
export type FormatInr = z.infer<typeof FormatInrSchema>;
