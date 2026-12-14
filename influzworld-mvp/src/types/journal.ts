// src/types/journal.ts — Zod schema for journal notes (src/data/journal.json).
// Dates are bilingual-friendly display strings like "12 Nov 2026".
import { z } from "zod";

export const JournalEntrySchema = z.object({
  id: z.string().min(1),
  date: z
    .string()
    .regex(/^\d{1,2} [A-Za-z]{3} \d{4}$/, {
      message: "date must look like '12 Nov 2026'",
    }),
  title: z.string().min(1),
  excerpt: z.string().min(1),
  image: z.string().min(1),
  to: z.string().min(1),
});
export type JournalEntry = z.infer<typeof JournalEntrySchema>;