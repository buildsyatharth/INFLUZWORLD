import { handle, ok } from "@/lib/http";
import { repos } from "@/lib/repo";
import { PageQuery } from "@/lib/schemas";

export const GET = handle(async (req) => {
  const sp = new URL(req.url).searchParams;
  const { page, limit } = PageQuery.parse(Object.fromEntries(sp));
  const { items, total } = await repos.creators.list({ page, limit });
  return ok(items, { page, limit, total });
});