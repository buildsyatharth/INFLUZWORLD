import { handle, ok, fail } from "@/lib/http";
import { repos } from "@/lib/repo";
import { requireRole } from "@/lib/auth";
import { CampaignCreateSchema, PageQuery } from "@/lib/schemas";

export const GET = handle(async (req) => {
  const sp = new URL(req.url).searchParams;
  const { page, limit } = PageQuery.parse(Object.fromEntries(sp));
  const { items, total } = await repos.campaigns.list({
    page, limit,
    filter: { status: sp.get("status") ?? undefined, niche: sp.get("niche") ?? undefined },
  });
  return ok(items, { page, limit, total });
});

export const POST = handle(async (req) => {
  const user = await requireRole(req, ["brand", "admin"]);
  const body = CampaignCreateSchema.parse(await req.json());
  const created = await repos.campaigns.create({
    ...body, status: "draft", brandId: user.brandId ?? body.brandId,
  } as any);
  return ok(created, undefined, 201);
});