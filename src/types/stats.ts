// src/types/stats.ts — Zod schema for the stats band (derived at load time).
import { z } from "zod";

export const StatsSchema = z.object({
  creators: z.number().int().nonnegative(),
  editors: z.number().int().nonnegative(),
  brands: z.number().int().nonnegative(),
  campaigns: z.number().int().nonnegative(),
  openCampaigns: z.number().int().nonnegative(),
  managedEditHours: z.number().int().positive(),
  microCreatorFollowersMin: z.number().int().positive(),
  microCreatorFollowersMax: z.number().int().positive(),
});
export type Stats = z.infer<typeof StatsSchema>;