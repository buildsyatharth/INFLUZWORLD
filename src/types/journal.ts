// src/types/journal.ts — Zod schema for journal notes (src/data/journal.json).
import { z } from "zod";

export const JournalCategorySchema = z.enum([
  "Brands",
  "Creators",
  "Editors",
  "Compliance",
]);
export type JournalCategory = z.infer<typeof JournalCategorySchema>;

export const JournalEntrySchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  category: JournalCategorySchema,
  date: z
    .string()
    .regex(/^\d{1,2} [A-Za-z]{3} \d{4}$/, {
      message: "date must look like '12 Nov 2026'",
    }),
  readingTime: z.string().min(1),
  title: z.string().min(1),
  excerpt: z.string().min(1),
  coverGradient: z.string().min(1),
  image: z.string().min(1),
  to: z.string().min(1),
  body: z.array(z.string().min(1)).min(3),
});
export type JournalEntry = z.infer<typeof JournalEntrySchema>;
