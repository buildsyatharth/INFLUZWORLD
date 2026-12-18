import { handle, ok, fail } from "@/lib/http";
import { repos } from "@/lib/repo";
import { readSession } from "@/lib/auth";
import { toPublicUser } from "@/lib/user";

export const GET = handle(async (req) => {
  const session = readSession(req);
  if (!session) return fail(401, "UNAUTHORIZED", "Please log in");

  const user = await repos.users.get(session.id);
  if (!user) return fail(401, "UNAUTHORIZED", "Please log in");

  return ok({ user: toPublicUser(user) });
});
