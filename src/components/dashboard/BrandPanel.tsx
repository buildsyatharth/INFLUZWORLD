import Link from "next/link";
import EmptyState from "./EmptyState";
import type { Campaign } from "@/lib/schemas";
import type { DashboardStats } from "@/types/dashboard";

export default function BrandPanel({
  stats,
  campaigns,
  isLoading,
}: {
  stats: DashboardStats;
  campaigns: Campaign[];
  isLoading?: boolean;
}) {
  const activeCampaigns = campaigns.filter(
    (c) => c.status === "open" || c.status === "in_progress",
  ).length;
  const totalBudget = campaigns.reduce(
    (sum, c) => sum + c.budgetInr,
    0,
  );

  const statusColors: Record<string, string> = {
    open: "bg-teal/10 text-teal",
    in_progress: "bg-saffron/10 text-saffron",
    completed: "bg-emerald/10 text-emerald",
    draft: "bg-rose/10 text-rose",
  };

  return (
    <div id="dashboard-panel-brand" role="tabpanel" aria-labelledby="dashboard-tab-brand">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="ds-eyebrow">Brand overview</p>
          <h1 className="ds-headline">Brand Dashboard</h1>
          <p className="ds-body">Manage your campaigns and briefs.</p>
        </div>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Campaigns"
          value={String(campaigns.length)}
          accent="saffron"
          delay="0ms"
        />
        <StatCard
          label="Active Campaigns"
          value={String(activeCampaigns)}
          accent="teal"
          delay="100ms"
        />
        <StatCard
          label="Total Budget"
          value={`₹${totalBudget.toLocaleString("en-IN")}`}
          accent="emerald"
          delay="200ms"
        />
        <StatCard
          label="Open Jobs"
          value={String(stats.openJobs)}
          accent="rose"
          delay="300ms"
        />
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <section className="ds-animate-in ds-lift ds-panel p-6" style={{ animationDelay: "400ms" }}>
          <div className="mb-6 flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded bg-dashboard-surface-strong text-rose">
              📢
            </span>
            <h2 className="ds-section-head">Brand Campaigns</h2>
          </div>
          <div className="space-y-3">
            {campaigns.map((campaign) => (
              <div
                key={campaign.id}
                className="ds-card p-4"
              >
                <Link
                  href={`/campaigns/${campaign.id}`}
                  className="block"
                >
                  <div className="mb-2 flex items-start justify-between gap-3">
                    <h3 className="font-semibold text-dashboard-text">
                      {campaign.title}
                    </h3>
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-medium uppercase ${statusColors[campaign.status] ?? "bg-rose/10 text-rose"}`}
                    >
                      {campaign.status}
                    </span>
                  </div>
                  <p className="mb-3 line-clamp-2 text-sm text-dashboard-text-muted">
                    {campaign.objective}
                  </p>
                  <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-dashboard-text-dim">
                    <div>
                      <dt className="uppercase tracking-wider text-dashboard-text-dim">
                        Budget
                      </dt>
                      <dd className="font-semibold text-dashboard-text">
                        ₹{campaign.budgetInr.toLocaleString("en-IN")}
                      </dd>
                    </div>
                    <div>
                      <dt className="uppercase tracking-wider text-dashboard-text-dim">
                        Platforms
                      </dt>
                      <dd className="font-semibold text-dashboard-text">
                        {campaign.platforms.join(", ")}
                      </dd>
                    </div>
                  </dl>
                </Link>
              </div>
            ))}
            {!isLoading && campaigns.length === 0 ? (
              <EmptyState
                title="No campaigns yet."
                description="Your brand campaigns will show up here."
              />
            ) : null}
          </div>
        </section>

        <section className="ds-animate-in ds-lift ds-panel p-6" style={{ animationDelay: "500ms" }}>
          <div className="mb-6 flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded bg-dashboard-surface-strong text-teal">
              📄
            </span>
            <h2 className="ds-section-head">Campaign Briefs</h2>
          </div>
          <div className="space-y-3">
            {campaigns.map((campaign) => (
              <BriefCard key={campaign.id} campaign={campaign} />
            ))}
            {!isLoading && campaigns.length === 0 ? (
              <EmptyState
                title="No briefs yet."
                description="Campaign briefs will appear here once you create a campaign."
              />
            ) : null}
          </div>
        </section>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  accent,
  delay = "0ms",
}: {
  label: string;
  value: string;
  accent: "saffron" | "teal" | "emerald" | "rose";
  delay?: string;
}) {
  const accentColors: Record<string, { bg: string; text: string }> = {
    saffron: { bg: "bg-saffron/10", text: "text-saffron" },
    teal: { bg: "bg-teal/10", text: "text-teal" },
    emerald: { bg: "bg-emerald/10", text: "text-emerald" },
    rose: { bg: "bg-rose/10", text: "text-rose" },
  };
  const { bg, text } = accentColors[accent];

  return (
    <div className="ds-animate-in ds-lift ds-stat-card p-5" style={{ animationDelay: delay }}>
      <p className="mb-1 ds-stat-label">{label}</p>
      <p className={`ds-stat-value ${text}`}>{value}</p>
      <div className={`mt-2 h-1 w-8 rounded-full ${bg}`} />
    </div>
  );
}

function BriefCard({
  campaign,
}: {
  campaign: Campaign;
}) {
  return (
    <div className="ds-card p-4">
      <h3 className="font-semibold text-dashboard-text mb-1">
        {campaign.title}
      </h3>
      <p className="text-xs text-dashboard-text-dim mb-3">
        {campaign.niche}
      </p>
      {campaign.brief ? (
        <>
          <p className="text-sm text-dashboard-text-muted mb-2 line-clamp-2">
            {campaign.brief.objective}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {campaign.brief.deliverables.map((d) => (
              <span
                key={d}
                className="rounded-full border border-dashboard-border bg-dashboard-surface-strong px-2.5 py-1 text-[11px] text-dashboard-text-dim"
              >
                {d}
              </span>
            ))}
          </div>
        </>
      ) : (
        <p className="text-xs text-dashboard-text-dim italic">
          No brief defined.
        </p>
      )}
    </div>
  );
}
