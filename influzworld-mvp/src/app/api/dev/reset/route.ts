import { handle, ok } from "@/lib/http";
import { resetAllRepos } from "@/lib/repo";

export const POST = handle(async () => {
  resetAllRepos();
  return ok({ message: "All repos reset to seed" });
});
