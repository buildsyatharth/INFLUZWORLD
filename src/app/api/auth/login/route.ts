import { handle, ok, fail } from "@/lib/http";

export const POST = handle(async (req) => {
  const { email, password } = await req.json();
  if (!email || !password || password.length < 6) {
    return fail(400, "VALIDATION", "Email and password (6+ chars) required");
  }
  return ok({ user: { id: "usr_00000001", email, name: email.split("@")[0], role: "creator" } });
});
