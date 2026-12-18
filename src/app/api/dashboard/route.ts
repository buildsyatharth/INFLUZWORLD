import { handle, ok } from "@/lib/http";
import { repos } from "@/lib/repo";
import { requireUser } from "@/lib/auth";
import { dashboardRoleFor } from "@/lib/roles";
import type {
  AssignmentSummary,
  CampaignSummary,
  DashboardData,
} from "@/types/dashboard";
import type { Job } from "@/types/jobs";

const SETTLED_STATUSES = ["approved", "paid"];

export const GET = handle(async (req) => {
  const session = await requireUser(req);
  const role = dashboardRoleFor(session.role);

  const wantsCreator = role === "creator" || role === "both";
  const wantsFreelancer = role === "freelancer" || role === "both";

  const campaigns: CampaignSummary[] = wantsCreator
    ? (
        await repos.campaigns.list({
          page: 1,
          limit: 50,
          filter: { status: "open" },
        })
      ).items
    : [];

  const jobs: Job[] = wantsFreelancer
    ? (
        await repos.jobs.list({
          page: 1,
          limit: 50,
          filter: { status: "open" },
        })
      ).items
    : [];

  const creatorProfile = wantsCreator
    ? (
        await repos.creators.list({
          page: 1,
          limit: 1,
          filter: { userId: session.id },
        })
      ).items[0] ?? null
    : null;

  const editorProfile = wantsFreelancer
    ? (
        await repos.editors.list({
          page: 1,
          limit: 1,
          filter: { userId: session.id },
        })
      ).items[0] ?? null
    : null;

  const assignmentFilters: Record<string, string>[] = [];
  if (creatorProfile) assignmentFilters.push({ creatorId: creatorProfile.id });
  if (editorProfile) assignmentFilters.push({ editorId: editorProfile.id });

  const rawAssignments = (
    await Promise.all(
      assignmentFilters.map((filter) =>
        repos.assignments.list({ page: 1, limit: 50, filter }),
      ),
    )
  ).flatMap(({ items }) => items);

  const campaignTitles = new Map(
    (await repos.campaigns.list({ page: 1, limit: 100 })).items.map(
      (campaign) => [campaign.id, campaign.title] as const,
    ),
  );

  const assignments: AssignmentSummary[] = rawAssignments.map((assignment) => ({
    id: assignment.id,
    title: campaignTitles.get(assignment.campaignId) ?? "Assignment",
    status: assignment.status,
    budgetInr: assignment.budgetInr,
    assignedAt: assignment.assignedAt,
  }));

  const activeAssignments = rawAssignments.filter(
    (assignment) => !SETTLED_STATUSES.includes(assignment.status),
  ).length;
  const totalEarnedInr = rawAssignments
    .filter((assignment) => SETTLED_STATUSES.includes(assignment.status))
    .reduce((sum, assignment) => sum + assignment.budgetInr, 0);

  const data: DashboardData = {
    role,
    stats: {
      availableCampaigns: campaigns.length,
      openJobs: jobs.length,
      activeAssignments,
      totalEarnedInr,
      rating:
        (creatorProfile?.ratingAvg as number | undefined) ??
        (editorProfile?.ratingAvg as number | undefined) ??
        0,
    },
    campaigns: campaigns.map((campaign) => ({
      id: campaign.id,
      title: campaign.title,
      status: campaign.status,
      objective: campaign.objective,
    })),
    jobs,
    assignments,
  };

  return ok(data);
});
