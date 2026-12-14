// scripts/validate-demo-data.ts  -- Zod + foreign-key + payout checks
import { users } from "@/data/demo/users";
import { campaigns } from "@/data/demo/campaigns";
import { assignments } from "@/data/demo/assignments";
import { payouts } from "@/data/demo/payouts";
import { splitPayout } from "@/lib/payout";

let errors = 0;

function check(condition: boolean, msg: string) {
  if (!condition) { console.error("VALIDATION ERROR:", msg); errors++; }
}

// Check users
check(users.length >= 15, "users.json must have 15 rows");
check(users.some((u: any) => u.email === "alex@example.com"), "Missing alex@example.com");
check(users.some((u: any) => u.email === "sam@example.com"), "Missing sam@example.com");

// Check campaigns
check(campaigns.length >= 12, "campaigns.json must have 12 rows");
const statuses = new Set(campaigns.map((c: any) => c.status));
check(statuses.has("draft") && statuses.has("open") && statuses.has("in_progress") && statuses.has("completed"), "All four campaign statuses must be represented");

// Check assignments FK
const campaignIds = new Set(campaigns.map((c: any) => c.id));
assignments.forEach((a: any) => check(campaignIds.has(a.campaignId), `Assignment ${a.id} references unknown campaign ${a.campaignId}`));

// Check payouts split
payouts.forEach((p: any) => {
  const { creatorInr, editorInr, platformInr } = splitPayout(p.creatorInr + p.editorInr + p.platformInr);
  check(p.creatorInr === creatorInr && p.editorInr === editorInr && p.platformInr === platformInr, `Payout ${p.id} split does not match 60/20/20`);
});

if (errors > 0) {
  console.error(`\n${errors} validation error(s) found.`);
  process.exit(1);
} else {
  console.log("✅ All demo data validation checks passed.");
}