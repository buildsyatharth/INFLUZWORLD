// scripts/validate-demo-data.ts  -- Zod + foreign-key + payout checks
import users from "@/data/demo/users.json";
import campaigns from "@/data/demo/campaigns.json";
import assignments from "@/data/demo/assignments.json";
import payouts from "@/data/demo/payouts.json";
import jobs from "@/data/demo/jobs.json";
import demoAccounts from "@/data/demo/demo-accounts.json";
import {
  CreatorProfileSchema,
  EditorProfileSchema,
  JobSchema,
  UserSchema,
} from "@/lib/schemas";

let errors = 0;

function splitPayout(totalInr: number) {
  const platformInr = Math.round(totalInr * 0.2);
  const editorInr = Math.round(totalInr * 0.2);
  const creatorInr = totalInr - platformInr - editorInr;
  return { creatorInr, editorInr, platformInr };
}

function check(condition: boolean, msg: string) {
  if (!condition) {
    console.error("VALIDATION ERROR:", msg);
    errors++;
  }
}

// Check users
check(users.length >= 15, "users.json must have 15 rows");

// Check campaigns
check(campaigns.length >= 12, "campaigns.json must have 12 rows");
const statuses = new Set(campaigns.map((c: { status: string }) => c.status));
check(
  statuses.has("draft") &&
    statuses.has("open") &&
    statuses.has("in_progress") &&
    statuses.has("completed"),
  "All four campaign statuses must be represented",
);

// Check the one-click demo accounts
const DEMO_PASSWORD_HASH =
  "$2b$10$abcdefghijklmnopqrstuu0SYq8twpcthS10uxQ26rv0s3Obj8Ufu";
const demoCreator = demoAccounts.users.find(
  (u) => u.email === "demo.creator@influzworld.dev",
);
const demoFreelancer = demoAccounts.users.find(
  (u) => u.email === "demo.freelancer@influzworld.dev",
);
check(!!demoCreator, "Missing demo.creator@influzworld.dev");
check(!!demoFreelancer, "Missing demo.freelancer@influzworld.dev");
check(
  demoCreator?.role === "creator",
  "demo.creator@influzworld.dev must have the creator role",
);
check(
  demoFreelancer?.role === "freelancer",
  "demo.freelancer@influzworld.dev must have the freelancer role",
);
check(
  demoCreator?.passwordHash === DEMO_PASSWORD_HASH &&
    demoFreelancer?.passwordHash === DEMO_PASSWORD_HASH,
  "Demo accounts must share the deterministic bcrypt hash of password123",
);

const demoUsers = UserSchema.array().safeParse(demoAccounts.users);
check(
  demoUsers.success,
  `demo-accounts.json users failed validation: ${
    demoUsers.success ? "" : demoUsers.error.message
  }`,
);

const demoCreatorProfiles = CreatorProfileSchema.array().safeParse(
  demoAccounts.creatorProfiles,
);
check(
  demoCreatorProfiles.success,
  `demo-accounts.json creator profiles failed validation: ${
    demoCreatorProfiles.success ? "" : demoCreatorProfiles.error.message
  }`,
);
const demoEditorProfiles = EditorProfileSchema.array().safeParse(
  demoAccounts.editorProfiles,
);
check(
  demoEditorProfiles.success,
  `demo-accounts.json editor profiles failed validation: ${
    demoEditorProfiles.success ? "" : demoEditorProfiles.error.message
  }`,
);

check(
  demoAccounts.creatorProfiles.some(
    (p) => p.userId === demoCreator?.id,
  ),
  "Demo creator profile must link to the demo creator user",
);
check(
  demoAccounts.editorProfiles.some((p) => p.userId === demoFreelancer?.id),
  "Demo editor profile must link to the demo freelancer user",
);

// Check assignments FK (demo assignments must point at real campaigns)
const campaignIds = new Set(campaigns.map((c: { id: string }) => c.id));
demoAccounts.assignments.forEach((a) =>
  check(
    campaignIds.has(a.campaignId),
    `Demo assignment ${a.id} references unknown campaign ${a.campaignId}`,
  ),
);
check(
  demoAccounts.assignments.every(
    (a) =>
      demoAccounts.creatorProfiles.some((p) => p.id === a.creatorId) &&
      demoAccounts.editorProfiles.some((p) => p.id === a.editorId),
  ),
  "Demo assignments must reference the demo creator and editor profiles",
);
check(
  assignments.length >= 12,
  "assignments.json must have 12 rows",
);

// Check jobs
const parsedJobs = JobSchema.array().safeParse(jobs);
check(
  parsedJobs.success,
  `jobs.json failed validation: ${parsedJobs.success ? "" : parsedJobs.error.message}`,
);
check(jobs.length >= 10, "jobs.json must have 10 rows");
check(
  jobs.filter((j: { status: string }) => j.status === "open").length > 0,
  "jobs.json must contain open jobs",
);

// Check payouts split
payouts.forEach(
  (p: { id: string; creatorInr: number; editorInr: number; platformInr: number }) => {
    const { creatorInr, editorInr, platformInr } = splitPayout(
      p.creatorInr + p.editorInr + p.platformInr,
    );
    check(
      p.creatorInr === creatorInr &&
        p.editorInr === editorInr &&
        p.platformInr === platformInr,
      `Payout ${p.id} split does not match 60/20/20`,
    );
  },
);

if (errors > 0) {
  console.error(`\n${errors} validation error(s) found.`);
  process.exit(1);
} else {
  console.log("✅ All demo data validation checks passed.");
}
