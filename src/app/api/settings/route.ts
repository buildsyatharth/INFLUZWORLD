import { handle, ok, fail } from "@/lib/http";
import { repos } from "@/lib/repo";
import { requireUser } from "@/lib/auth";
import { SettingsUpdateSchema } from "@/types/settings";

export const GET = handle(async (req) => {
  const session = await requireUser(req);

  const { items } = await repos.settings.list({
    page: 1,
    limit: 1,
    filter: { userId: session.id },
  });
  const settings = items[0] ?? null;

  return ok({ settings });
});

export const PATCH = handle(async (req) => {
  const session = await requireUser(req);
  const body = SettingsUpdateSchema.parse(await req.json());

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
  });
  if (!updated) {
    return fail(500, "INTERNAL", "Failed to update settings.");
  }

  return ok(updated);
});
