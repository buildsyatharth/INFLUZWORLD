// src/types/campaigns.ts — Zod schema for derived campaign records (src/data/campaigns.json).
// Reuses src/data/demo/campaigns.json records as-is; /campaigns lists status === "open".
import { z } from "zod";

export const CampaignDeliverableSchema = z.object({
  type: z.string().min(1).max(64),
  count: z.number().int().positive(),
});

export const CampaignSchema = z.object({
  id: z.string().regex(/^cmp_/, { message: "campaign id must start with 'cmp_'" }),
  brandId: z.string().regex(/^brd_/, { message: "brandId must start with 'brd_'" }),
  title: z.string().min(3),
  niche: z.string().min(1),
  platforms: z.array(z.string().min(1)).min(1),
  objective: z.string().min(1).max(500),
  deliverables: z.array(CampaignDeliverableSchema).min(1),
  budgetInr: z.number().positive(),
  deadline: z.string().datetime(),
  status: z.enum(["draft", "open", "in_progress", "completed"]),
  brief: z
    .object({
      objective: z.string().min(10),
      deliverables: z.array(z.string()).min(1),
      hooks: z.array(z.string()).default([]),
      tone: z.string().optional(),
    })
    .optional()
    .nullable(),
  followerRange: z
    .object({
      min: z.number().int().nonnegative(),
      max: z.number().int().nonnegative(),
    })
    .optional()
    .nullable(),
  applicantsCount: z.number().int().nonnegative().default(0),
  createdAt: z.string().datetime(),
});
export type Campaign = z.infer<typeof CampaignSchema>;