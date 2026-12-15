// src/types/reviews.ts — Zod schema for review-timeline items (src/data/reviews.json).
// Derived from src/data/demo/reviews.json with Indian-sounding authors.
import { z } from "zod";

export const ReviewSchema = z.object({
  id: z.string().min(1),
  author: z.string().min(1),
  role: z.enum(["Brand", "Creator", "Editor"]),
  comment: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  timestamp: z.string().datetime(),
  timestampSeconds: z.number().int().nonnegative().optional(),
});
export type Review = z.infer<typeof ReviewSchema>;