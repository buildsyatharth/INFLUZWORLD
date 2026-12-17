import { handle, ok } from "@/lib/http";

export const GET = handle(async () => {
  return ok({ user: { id: "usr_00000001", email: "demo@example.com", name: "Demo User", role: "creator" } });
});
