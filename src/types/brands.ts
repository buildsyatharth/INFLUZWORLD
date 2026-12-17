// src/types/brands.ts — Zod schema for derived brand records (src/data/brands.json).
// Reuses src/data/demo/brands.json records as-is (Indian companies, cities, ₹ budgets).
import { z } from "zod";

export const BrandSchema = z.object({
  id: z.string().regex(/^brd_/, { message: "brand id must start with 'brd_'" }),
  userId: z.string().min(1),
  companyName: z.string().min(1).max(120),
  industry: z.string().min(1).max(80),
  city: z.string().min(1),
  companySize: z.enum(["1-10", "11-50", "51-200", "201-500", "501+"]),
  monthlyBudgetBandInr: z.object({
    min: z.number().int().nonnegative(),
    max: z.number().int().nonnegative(),
  }),
  website: z.string().url().optional().nullable(),
  verified: z.boolean(),
  description: z.string().max(500).optional().nullable(),
});
export type Brand = z.infer<typeof BrandSchema>;