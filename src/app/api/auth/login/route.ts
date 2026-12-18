import bcrypt from "bcryptjs";
import { handle, ok, fail } from "@/lib/http";
import { repos } from "@/lib/repo";
import { makeSession, sessionCookie } from "@/lib/auth";
import { toPublicUser } from "@/lib/user";
import { LoginSchema } from "@/lib/schemas";

export const POST = handle(async (req) => {
  const { email, password } = LoginSchema.parse(await req.json());
  const normalizedEmail = email.trim().toLowerCase();

  const { items } = await repos.users.list({
    page: 1,
    limit: 5,
    filter: { email: normalizedEmail },
  });
  const user = items[0];
  if (!user) return fail(401, "UNAUTHORIZED", "Invalid email or password");

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatches) {
    return fail(401, "UNAUTHORIZED", "Invalid email or password");
  }

  const updated = await repos.users.update(user.id, {
    lastLoginAt: new Date().toISOString(),
  });
  const signedIn = updated ?? user;

  const res = ok({ user: toPublicUser(signedIn) });
  res.cookies.set(
    sessionCookie(makeSession({ id: signedIn.id, role: signedIn.role })),
  );
  return res;
});
