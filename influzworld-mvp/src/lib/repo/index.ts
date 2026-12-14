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
  users: new JsonRepo<typeof users[number]>(users, "usr_"),
  campaigns: new JsonRepo<typeof campaigns[number]>(campaigns, "cmp_"),
  creators: new JsonRepo<typeof creators[number]>(creators, "crt_"),
  editors: new JsonRepo<typeof editors[number]>(editors, "edt_"),
  brands: new JsonRepo<typeof brands[number]>(brands, "brd_"),
  assignments: new JsonRepo<typeof assignments[number]>(assignments, "asg_"),
  reviews: new JsonRepo<typeof reviews[number]>(reviews, "rv_"),
  payouts: new JsonRepo<typeof payouts[number]>(payouts, "pay_"),
  mediaAssets: new JsonRepo<typeof mediaAssets[number]>(mediaAssets, "ma_"),
  loginEvents: new JsonRepo<typeof loginEvents[number]>(loginEvents, "le_"),
};

/** Reset every in-memory repo overlay back to its seed (demo mode only). */
export function resetAllRepos(): void {
  Object.values(repos).forEach((repo) => void repo.reset());
}