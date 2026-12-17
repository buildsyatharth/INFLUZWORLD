import { handle, ok, fail } from "@/lib/http";

export const POST = handle(async (req) => {
  const { email, password, role, displayName } = await req.json();
  if (!email || !password || password.length < 6) {
    return fail(400, "VALIDATION", "Email and password (6+ chars) required");
  }
  const userId = "usr_" + crypto.randomUUID().slice(0, 8);
  const user = { id: userId, email, name: displayName, displayName, role: role || "creator", avatarUrl: undefined };
  return ok({ user }, undefined, 201);
});
