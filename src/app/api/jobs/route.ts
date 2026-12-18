import { handle, ok } from "@/lib/http";
import { repos } from "@/lib/repo";
import { requireRole } from "@/lib/auth";
import { JobListQuery } from "@/lib/schemas";

export const GET = handle(async (req) => {
  await requireRole(req, ["freelancer", "creator", "editor", "admin"]);

  const sp = new URL(req.url).searchParams;
  const { page, limit, status } = JobListQuery.parse(Object.fromEntries(sp));

  const { items, total } = await repos.jobs.list({
    page,
    limit,
    filter: { status },
  });
  return ok(items, { page, limit, total });
});
