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
import payouts from "@/data/demo/payouts.json";
import settings from "@/data/demo/settings.json";
import mediaAssets from "@/data/demo/media_assets.json";
import loginEvents from "@/data/demo/login_events.json";
import jobs from "@/data/demo/jobs.json";
import demoAccounts from "@/data/demo/demo-accounts.json";
import type { CreatorProfile, EditorProfile, User } from "@/lib/schemas";
import type { Settings } from "@/types/settings";
import type { Job } from "@/types/jobs";

type AssignmentRow = typeof assignments[number];

// The demo-account fixture is merged on top of the generated seeds so that
// re-running the seed generators can never wipe the sign-in demo accounts.
const allUsers = [
  ...(users as unknown as User[]),
  ...(demoAccounts.users as unknown as User[]),
];
const allCreators = [
  ...(creators as unknown as CreatorProfile[]),
  ...(demoAccounts.creatorProfiles as unknown as CreatorProfile[]),
];
const allEditors = [
  ...(editors as unknown as EditorProfile[]),
  ...(demoAccounts.editorProfiles as unknown as EditorProfile[]),
];
const allAssignments = [
  ...(assignments as unknown as AssignmentRow[]),
  ...(demoAccounts.assignments as unknown as AssignmentRow[]),
];
const allJobs = jobs as unknown as Job[];

export const repos = {
  users: new JsonRepo<User>(allUsers, "usr_"),
  campaigns: new JsonRepo<typeof campaigns[number]>(campaigns, "cmp_"),
  creators: new JsonRepo<CreatorProfile>(allCreators, "crt_"),
  editors: new JsonRepo<EditorProfile>(allEditors, "edt_"),
  brands: new JsonRepo<typeof brands[number]>(brands, "brd_"),
  assignments: new JsonRepo<AssignmentRow>(allAssignments, "asg_"),
  payouts: new JsonRepo<typeof payouts[number]>(payouts, "pay_"),
  settings: new JsonRepo<Settings>(settings as Settings[], "set_"),
  mediaAssets: new JsonRepo<typeof mediaAssets[number]>(mediaAssets, "ma_"),
  loginEvents: new JsonRepo<typeof loginEvents[number]>(loginEvents, "le_"),
  jobs: new JsonRepo<Job>(allJobs, "job_"),
};

/** Reset every in-memory repo overlay back to its seed (demo mode only). */
export function resetAllRepos(): void {
  Object.values(repos).forEach((repo) => void repo.reset());
}
