// src/types/settings.ts — Zod schema for user account settings and escrow config.
import { z } from "zod";

export const SettingsSchema = z.object({
  id: z.string().regex(/^set_/),
  userId: z.string().min(1),
  notifications: z.object({
    email: z.boolean(),
    push: z.boolean(),
    marketing: z.boolean(),
  }),
  language: z.string(),
  timezone: z.string(),
  profileVisibility: z.enum(["public", "private"]),
  emailDigest: z.enum(["daily", "weekly", "monthly"]),
  websiteTheme: z.enum(["light", "dark", "system"]),
    status: z.enum(["active", "deleted"]).default("active"),
    // Escrow preferences (shared with the Escrow & Payouts page)
  platformFeePercent: z.number().int().min(0).max(30).default(20),
  payoutSchedule: z.enum(["weekly", "monthly", "on-demand"]).default("weekly"),
  minimumPayoutThreshold: z.number().int().nonnegative().default(500),
  autoReleaseEnabled: z.boolean().default(false),
  autoReleaseDays: z.number().int().min(1).max(30).default(7),
  payoutMethod: z.enum(["bank", "upi"]).default("bank"),
  payoutDetails: z.object({
    accountHolder: z.string().default(""),
    accountNumber: z.string().default(""),
    ifsc: z.string().default(""),
    upiId: z.string().default(""),
  }),
  updatedAt: z.string().datetime(),
});
export type Settings = z.infer<typeof SettingsSchema>;

export const SettingsUpdateSchema = SettingsSchema.partial().omit({
  id: true,
  userId: true,
});
export type SettingsUpdateInput = z.infer<typeof SettingsUpdateSchema>;

/** Escrow split for a single payout, computed from the platform fee percent. */
export const EscrowSplitSchema = z.object({
  assignmentId: z.string(),
  totalBudgetInr: z.number().positive(),
  creatorPayoutInr: z.number().nonnegative(),
  editorPayoutInr: z.number().nonnegative(),
  platformFeeInr: z.number().nonnegative(),
});
export type EscrowSplit = z.infer<typeof EscrowSplitSchema>;
