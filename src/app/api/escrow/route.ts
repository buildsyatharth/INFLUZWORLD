import { handle, ok, fail } from "@/lib/http";
import { repos } from "@/lib/repo";
import { requireUser } from "@/lib/auth";
import type { Settings } from "@/types/settings";
import { z } from "zod";

const ReleaseBody = z.object({
  payoutId: z.string().min(1),
});

const ConfigPatch = z.object({
  platformFeePercent: z.number().int().min(0).max(30).optional(),
  payoutSchedule: z.enum(["weekly", "monthly", "on-demand"]).optional(),
  minimumPayoutThreshold: z.number().int().nonnegative().optional(),
  autoReleaseEnabled: z.boolean().optional(),
  autoReleaseDays: z.number().int().min(1).max(30).optional(),
  payoutMethod: z.enum(["bank", "upi"]).optional(),
  payoutDetails: z
    .object({
      accountHolder: z.string().optional(),
      accountNumber: z.string().optional(),
      ifsc: z.string().optional(),
      upiId: z.string().optional(),
    })
    .optional(),
});

export const GET = handle(async (req) => {
  const session = await requireUser(req);

  const { items: payouts } = await repos.payouts.list({
    page: 1,
    limit: 100,
  });

  const { items: settingsItems } = await repos.settings.list({
    page: 1,
    limit: 1,
    filter: { userId: session.id },
  });
  const config = settingsItems[0] ?? null;

  const released = payouts.filter((p) => p.status === "released");
  const pending = payouts.filter((p) => p.status === "pending");

  const total = (p: (typeof payouts)[number]) =>
    p.creatorInr + p.editorInr + p.platformInr;

  const availableBalance = released.reduce((sum, p) => sum + total(p), 0);
  const pendingBalance = pending.reduce((sum, p) => sum + total(p), 0);

  return ok({
    payouts,
    config,
    balances: { availableBalance, pendingBalance },
  });
});

export const POST = handle(async (req) => {
  const session = await requireUser(req);
  const { payoutId } = ReleaseBody.parse(await req.json());

  const { items } = await repos.payouts.list({
    page: 1,
    limit: 100,
  });
  const payout = items.find((p) => p.id === payoutId);
  if (!payout) {
    return fail(404, "NOT_FOUND", "Payout not found.");
  }
  if (payout.status !== "pending") {
    return fail(400, "INVALID_STATUS", "Only pending payouts can be released.");
  }

  const updated = await repos.payouts.update(payoutId, {
    status: "released",
  });
  if (!updated) {
    return fail(500, "INTERNAL", "Failed to release payout.");
  }

  return ok(updated);
});

export const PATCH = handle(async (req) => {
  const session = await requireUser(req);
  const body = ConfigPatch.parse(await req.json());

  const { items } = await repos.settings.list({
    page: 1,
    limit: 1,
    filter: { userId: session.id },
  });
  const existing = items[0];
  if (!existing) {
    return fail(404, "NOT_FOUND", "Settings not found for this user.");
  }

  const updated = await repos.settings.update(existing.id, {
    ...body,
    updatedAt: new Date().toISOString(),
  } as Partial<Settings>);
  if (!updated) {
    return fail(500, "INTERNAL", "Failed to update escrow config.");
  }

  return ok(updated);
});
