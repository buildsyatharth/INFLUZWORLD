import { handle, ok } from "@/lib/http";

export const GET = handle(async () => {
  return ok({ status: "healthy", timestamp: new Date().toISOString() });
});
