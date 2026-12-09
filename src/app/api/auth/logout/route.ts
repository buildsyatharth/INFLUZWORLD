import { handle, ok } from "@/lib/http";

export const POST = handle(async () => {
  return ok({ message: "Logged out" });
});
