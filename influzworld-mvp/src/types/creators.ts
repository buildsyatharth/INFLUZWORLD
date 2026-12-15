// src/types/creators.ts — Zod schema for derived creator records (src/data/creators.json).
// Derived from src/data/demo/creators.json, joined with src/data/demo/users.json for names.
import { z } from "zod";

export const TalentRoleSchema = z.enum([
  "Content Creator",
  "Video Editor",
  "Graphic Designer",
  "UI/UX Designer",
  "Animator",
]);
export type TalentRole = z.infer<typeof TalentRoleSchema>;

export const CreatorPriceBandSchema = z
  .object({
    min: z.number().int().nonnegative(),
    max: z.number().int().nonnegative(),
  })
  .refine((data) => data.max >= data.min, {
    message: "priceBandInr.max must be >= priceBandInr.min",
    path: ["max"],
  });

export const CreatorSchema = z.object({
  id: z.string().regex(/^crt_/, { message: "creator id must start with 'crt_'" }),
  name: z.string().min(2),
  handle: z.string().min(2).max(64),
  city: z.string().min(1),
  state: z.string().min(1),
  niche: z.array(z.string().min(1)).min(1),
  followers: z.number().int().nonnegative(),
  ratingAvg: z.number().min(0).max(5),
  priceBandInr: CreatorPriceBandSchema,
  availability: z.enum(["available", "busy"]),
  verified: z.boolean(),
  role: TalentRoleSchema,
  languages: z.array(z.string().min(1)).min(1),
  skills: z.array(z.string().min(1)).min(1),
  bio: z.string().max(500).optional().nullable(),
  joinedAt: z.string().datetime(),
  avatarUrl: z.string().optional().nullable(),
});
export type Creator = z.infer<typeof CreatorSchema>;