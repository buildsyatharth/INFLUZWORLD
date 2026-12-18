import Link from "next/link";

import PublicShell from "@/components/shared/PublicShell";

export default function CampaignsPage() {
  return (
    <PublicShell
      hues={["teal", "indigo", "saffron"]}
      placements={["top-left", "bottom-right", "center"]}
      intensity={0.38}
    >
      <section className="public-route-panel mx-auto max-w-3xl text-center" data-testid="campaigns-open-briefs">
        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.24em] text-[#f2a33a]">
          Open briefs
        </p>
        <h1 className="public-route-title">Campaigns</h1>
        <p className="mx-auto mt-6 max-w-xl text-base leading-7 text-[#f7f3ec]/72 sm:text-lg">
          Explore open briefs from Indian D2C brands and start collaborating with
          vetted creators and editors.
        </p>
        <div className="mt-9">
          <Link href="/" className="public-ghost-button">
            <span aria-hidden="true">←</span>
            Back to home
          </Link>
        </div>
      </section>
    </PublicShell>
  );
}
