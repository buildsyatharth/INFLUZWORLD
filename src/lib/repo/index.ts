// src/lib/repo/index.ts -- routes only ever talk to this interface
export interface Repo<T extends { id: string }> {
  list(o: {
    page: number;
    limit: number;
    filter?: Record<string, string | undefined>;
  }): Promise<{ items: T[]; total: number }>;
  get(id: string): Promise<T | null>;
  create(input: Omit<T, "id">): Promise<T>;
  update(id: string, patch: Partial<T>): Promise<T | null>;
  remove(id: string): Promise<boolean>;
}

import { JsonRepo } from "./JsonRepo";
import users from "@/data/demo/users.json";
import campaigns from "@/data/demo/campaigns.json";
import creators from "@/data/demo/creators.json";
import editors from "@/data/demo/editors.json";
import brands from "@/data/demo/brands.json";
import assignments from "@/data/demo/assignments.json";
import reviews from "@/data/demo/reviews.json";
import payouts from "@/data/demo/payouts.json";
import mediaAssets from "@/data/demo/media_assets.json";
import loginEvents from "@/data/demo/login_events.json";

export const repos = {
  users: new JsonRepo<any>(users as any, "usr_"),
  campaigns: new JsonRepo<any>(campaigns as any, "cmp_"),
  creators: new JsonRepo<any>(creators as any, "crt_"),
  editors: new JsonRepo<any>(editors as any, "edt_"),
  brands: new JsonRepo<any>(brands as any, "brd_"),
  assignments: new JsonRepo<any>(assignments as any, "asg_"),
  reviews: new JsonRepo<any>(reviews as any, "rv_"),
  payouts: new JsonRepo<any>(payouts as any, "pay_"),
  mediaAssets: new JsonRepo<any>(mediaAssets as any, "ma_"),
  loginEvents: new JsonRepo<any>(loginEvents as any, "le_"),
};

/** Reset every in-memory repo overlay back to its seed (demo mode only). */
export function resetAllRepos(): void {
  ;(Object.values(repos) as JsonRepo<any>[]).forEach((repo) => void repo.reset());
}