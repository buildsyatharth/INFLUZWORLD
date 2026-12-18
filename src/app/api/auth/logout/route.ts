import { handle, ok } from "@/lib/http";
import { clearSessionCookie } from "@/lib/auth";

export const POST = handle(async () => {
  const res = ok({ message: "Logged out" });
  res.cookies.set(clearSessionCookie());
  return res;
});
