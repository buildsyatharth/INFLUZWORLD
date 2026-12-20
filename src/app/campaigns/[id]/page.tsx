import { redirect } from "next/navigation";
import { repos } from "@/lib/repo";

export default async function CampaignDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const campaign = await repos.campaigns.get(id);

  if (!campaign) {
    redirect("/campaigns");
  }

  const statusColors: Record<string, { bg: string; text: string }> = {
    open: { bg: "bg-teal/10", text: "text-teal" },
    in_progress: { bg: "bg-saffron/10", text: "text-saffron" },
    completed: { bg: "bg-emerald/10", text: "text-emerald" },
    draft: { bg: "bg-rose/10", text: "text-rose" },
  };
  const style = statusColors[campaign.status] ?? statusColors.open;

  return (
    <div className="min-h-screen bg-[#0e1230] text-[#f7f3ec]">
      <nav className="mx-auto max-w-5xl px-6 py-6">
        <a
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm font-medium text-saffron hover:text-saffron/90 transition-colors"
        >
          <span aria-hidden="true">←</span> Back to dashboard
        </a>
      </nav>

      <div className="mx-auto max-w-5xl px-6 py-10">
        <div className="mb-6 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-saffron/80">
              Campaign brief
            </p>
            <h1 className="mt-1 text-3xl font-serif font-semibold text-[#f7f3ec] tracking-tight">
              {campaign.title}
            </h1>
          </div>
          <span
            className={`rounded px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider ${style.bg} ${style.text}`}
          >
            {campaign.status}
          </span>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="col-span-2 lg:col-span-1">
            <div className="border border-[#f7f3ec]/12 rounded-2xl p-6 bg-[#0a1230]/40">
              <h2 className="mb-4 text-xl font-serif font-semibold text-[#f7f3ec]">
                Details
              </h2>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
                <div>
                  <dt className="text-xs uppercase tracking-wider text-[#f7f3ec]/50">
                    Niche
                  </dt>
                  <dd className="text-[#f7f3ec]">{campaign.niche}</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-[#f7f3ec]/50">
                    Platforms
                  </dt>
                  <dd className="text-[#f7f3ec]">
                    {campaign.platforms.join(", ")}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-[#f7f3ec]/50">
                    Budget
                  </dt>
                  <dd className="text-[#f7f3ec] font-medium">
                    ₹{campaign.budgetInr.toLocaleString("en-IN")}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-[#f7f3ec]/50">
                    Deadline
                  </dt>
                  <dd className="text-[#f7f3ec] font-medium">
                    {new Date(campaign.deadline).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-xs uppercase tracking-wider text-[#f7f3ec]/50">
                    Objective
                  </dt>
                  <dd className="mt-1 text-[#f7f3ec]/80 leading-relaxed">
                    {campaign.objective}
                  </dd>
                </div>
              </dl>
            </div>
          </section>

          <section className="col-span-2 lg:col-span-1">
            <div className="border border-[#f7f3ec]/12 rounded-2xl p-6 bg-[#0a1230]/40">
              <h2 className="mb-4 text-xl font-serif font-semibold text-[#f7f3ec]">
                Deliverables
              </h2>
              <ul className="space-y-2">
                {campaign.deliverables.map((d) => (
                  <li
                    key={`${d.type}-${d.count}`}
                    className="flex items-center gap-3 px-3 py-2 rounded-lg border border-[#f7f3ec]/10 bg-[#0a1230]/20"
                  >
                    <span className="text-[#f7f3ec]/70">{d.type}</span>
                    <span className="ml-auto text-saffron font-mono">
                      × {d.count}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="col-span-2 lg:col-span-1">
            <div className="border border-[#f7f3ec]/12 rounded-2xl p-6 bg-[#0a1230]/40">
              <h2 className="mb-4 text-xl font-serif font-semibold text-[#f7f3ec]">
                Brief
              </h2>
              {campaign.brief ? (
                <>
                  <div className="mb-4">
                    <p className="text-xs uppercase tracking-wider text-[#f7f3ec]/50 mb-1">
                      Objective
                    </p>
                    <p className="text-[#f7f3ec]/90 leading-relaxed">
                      {campaign.brief.objective}
                    </p>
                  </div>
                  <div className="mb-4">
                    <p className="text-xs uppercase tracking-wider text-[#f7f3ec]/50 mb-1">
                      Deliverables
                    </p>
                    <p className="text-[#f7f3ec]/90 leading-relaxed">
                      {campaign.brief.deliverables.join(", ")}
                    </p>
                  </div>
                  {campaign.brief.hooks && campaign.brief.hooks.length > 0 && (
                    <div className="mb-4">
                      <p className="text-xs uppercase tracking-wider text-[#f7f3ec]/50 mb-1">
                        Hooks
                      </p>
                      <ul className="space-y-1 text-[#f7f3ec]/90 leading-relaxed list-disc list-inside">
                        {campaign.brief.hooks.map((hook, i) => (
                          <li key={i}>{hook}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {campaign.brief.tone && (
                    <p className="text-xs text-[#f7f3ec]/50 italic">
                      Tone: {campaign.brief.tone}
                    </p>
                  )}
                </>
              ) : (
                <p className="text-[#f7f3ec]/50 italic">
                  No brief available for this campaign.
                </p>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
