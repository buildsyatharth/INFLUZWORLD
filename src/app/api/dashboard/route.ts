import { handle, ok } from "@/lib/http";
import { repos } from "@/lib/repo";
import { requireUser } from "@/lib/auth";
import { dashboardRoleFor } from "@/lib/roles";
import type {
  AssignmentSummary,
  DashboardData,
} from "@/types/dashboard";
import type { Job } from "@/types/jobs";
import type { Campaign } from "@/lib/schemas";

const SETTLED_STATUSES = ["approved", "paid"];

export const GET = handle(async (req) => {
  const session = await requireUser(req);
  const role = dashboardRoleFor(session.role);

  const wantsCreator = role === "creator" || role === "both";
  const wantsFreelancer = role === "freelancer" || role === "both";
  const wantsBrand = role === "brand";

  let campaigns: Campaign[] = [];
  if (wantsCreator) {
    campaigns = (
      await repos.campaigns.list({
        page: 1,
        limit: 50,
        filter: { status: "open" },
      })
    ).items as Campaign[];
  } else if (wantsBrand) {
    const brands = await repos.brands.list({
      page: 1,
      limit: 1,
      filter: { userId: session.id },
    });
    const brandCampaigns = await Promise.all(
      brands.items.map((brand) =>
        repos.campaigns.list({
          page: 1,
          limit: 100,
          filter: { brandId: brand.id },
        }).then(({ items }) => items),
      ),
    );
    campaigns = brandCampaigns.flat() as Campaign[];
  }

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

  // For brand role, also include assignments tied to the brand's campaigns so
  // the brand dashboard can show active assignments and earned budget.
  let brandAssignments: typeof rawAssignments = [];
  if (wantsBrand) {
    const brandCampaignIds = new Set(campaigns.map((c) => c.id));
    const allAssignments = (
      await repos.assignments.list({ page: 1, limit: 200 })
    ).items;
    brandAssignments = allAssignments.filter((a) =>
      brandCampaignIds.has(a.campaignId),
    );
  }

  const allAssignments = [...rawAssignments, ...brandAssignments];

  const campaignTitles = new Map(
    (await repos.campaigns.list({ page: 1, limit: 100 })).items.map(
      (campaign) => [campaign.id, campaign.title] as const,
    ),
  );

  const assignments: AssignmentSummary[] = allAssignments.map((assignment) => ({
    id: assignment.id,
    title: campaignTitles.get(assignment.campaignId) ?? "Assignment",
    status: assignment.status,
    budgetInr: assignment.budgetInr,
    assignedAt: assignment.assignedAt,
  }));

  const activeAssignments = allAssignments.filter(
    (assignment) => !SETTLED_STATUSES.includes(assignment.status),
  ).length;
  const totalEarnedInr = allAssignments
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
    campaigns,
    jobs,
    assignments,
  };

  return ok(data);
});
