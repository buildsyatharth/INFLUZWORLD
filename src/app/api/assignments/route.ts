import { handle, ok } from "@/lib/http";
import { repos } from "@/lib/repo";
import { requireRole } from "@/lib/auth";
import { PageQuery } from "@/lib/schemas";

/**
 * Assignments are keyed by profile id, not user id: creators link through
 * creators.json (creatorId) and freelancers through editors.json (editorId).
 */
export const GET = handle(async (req) => {
  const user = await requireRole(req, [
    "freelancer",
    "creator",
    "brand",
    "editor",
    "admin",
  ]);
  const sp = new URL(req.url).searchParams;
  const { page, limit } = PageQuery.parse(Object.fromEntries(sp));

  const filter: Record<string, string | undefined> = {};

  if (user.role === "creator") {
    const { items } = await repos.creators.list({
      page: 1,
      limit: 1,
      filter: { userId: user.id },
    });
    filter.creatorId = items[0]?.id ?? "__no_creator_profile__";
  }

  if (user.role === "freelancer" || user.role === "editor") {
    const { items } = await repos.editors.list({
      page: 1,
      limit: 1,
      filter: { userId: user.id },
    });
    filter.editorId = items[0]?.id ?? "__no_editor_profile__";
  }

  if (user.role === "brand") {
    filter.brandId = user.brandId ?? "__no_brand__";
  }

  const { items, total } = await repos.assignments.list({ page, limit, filter });
  return ok(items, { page, limit, total });
});

export const POST = handle(async (req) => {
  const user = await requireRole(req, ["brand", "admin"]);
  const body = await req.json();
  const created = await repos.assignments.create({ ...body, brandId: user.brandId });
  return ok(created, undefined, 201);
});
