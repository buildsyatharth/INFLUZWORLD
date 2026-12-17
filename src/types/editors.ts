// src/types/editors.ts — Zod schema for derived editor records (src/data/editors.json).
// Derived from src/data/demo/editors.json with Indian names substituted for placeholder names.
import { z } from "zod";

import { TalentRoleSchema } from "./creators";

export const EditorSchema = z.object({
  id: z.string().regex(/^ed_/, { message: "editor id must start with 'ed_'" }),
  name: z.string().min(2),
  city: z.string().min(1),
  specialty: z.string().min(1),
  tools: z.array(z.string().min(1)).min(1),
  turnaroundHours: z.number().int().positive(),
  ratingAvg: z.number().min(0).max(5),
  verified: z.boolean(),
  role: TalentRoleSchema,
  languages: z.array(z.string().min(1)).min(1),
  skills: z.array(z.string().min(1)).min(1),
  bio: z.string().max(500).optional().nullable(),
});
export type Editor = z.infer<typeof EditorSchema>;