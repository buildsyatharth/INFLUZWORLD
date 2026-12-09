import { handle, ok, fail } from "@/lib/http";
import { repos } from "@/lib/repo";
import { requireRole } from "@/lib/auth";
import { PageQuery } from "@/lib/schemas";

export const GET = handle(async (req) => {
  const user = await requireRole(req, ["freelancer", "creator", "brand", "editor", "admin"]);
  const sp = new URL(req.url).searchParams;
  const { page, limit } = PageQuery.parse(Object.fromEntries(sp));
  const filter: Record<string, string | undefined> = {};
  if (user.role === "freelancer" || user.role === "creator") filter.creatorId = user.id;
  if (user.role === "brand") filter.brandId = user.brandId;
  const { items, total } = await repos.assignments.list({ page, limit, filter });
  return ok(items, { page, limit, total });
});

export const POST = handle(async (req) => {
  const user = await requireRole(req, ["brand", "admin"]);
  const body = await req.json();
  const created = await repos.assignments.create({ ...body, brandId: user.brandId } as any);
  return ok(created, undefined, 201);
});
