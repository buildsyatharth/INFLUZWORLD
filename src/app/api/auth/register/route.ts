import bcrypt from "bcryptjs";
import { handle, ok, fail } from "@/lib/http";
import { repos } from "@/lib/repo";
import { makeSession, sessionCookie } from "@/lib/auth";
import { toPublicUser } from "@/lib/user";
import { RegisterSchema } from "@/lib/schemas";

const SIGNUP_ROLES = ["creator", "freelancer", "brand", "editor"] as const;

export const POST = handle(async (req) => {
  const body = RegisterSchema.parse(await req.json());
  const email = body.email.trim().toLowerCase();

  if (!SIGNUP_ROLES.includes(body.role as (typeof SIGNUP_ROLES)[number])) {
    return fail(400, "VALIDATION", "That role cannot be selected at sign-up");
  }

  const { items } = await repos.users.list({
    page: 1,
    limit: 1,
    filter: { email },
  });
  if (items.length > 0) {
    return fail(409, "CONFLICT", "An account with that email already exists");
  }

  const passwordHash = await bcrypt.hash(body.password, 10);
  const created = await repos.users.create({
    email,
    name: body.name,
    displayName: body.name,
    role: body.role,
    avatarUrl: null,
    lastLoginAt: null,
    passwordHash,
    createdAt: new Date().toISOString(),
  });

  const res = ok({ user: toPublicUser(created) }, undefined, 201);
  res.cookies.set(
    sessionCookie(makeSession({ id: created.id, role: created.role })),
  );
  return res;
});
