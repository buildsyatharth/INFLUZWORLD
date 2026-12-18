"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import PublicShell from "@/components/shared/PublicShell";
import { api } from "@/services/apiClient";

type CreatorRow = {
  id: string;
  handle: string;
  niches?: string[];
  bio?: string | null;
  ratingAvg?: number | null;
  ratingCount?: number | null;
};

const NICHE_GLOWS: Record<string, string> = {
  fashion: "rgb(var(--glow-rose))",
  beauty: "rgb(var(--glow-saffron))",
  technology: "rgb(var(--glow-teal))",
  fitness: "rgb(var(--glow-emerald))",
  food: "rgb(var(--glow-terracotta))",
  travel: "rgb(var(--glow-indigo))",
};

function getCreatorGlow(niche: string) {
  const normalizedNiche = niche.toLowerCase();
  const matchingHue = Object.entries(NICHE_GLOWS).find(([keyword]) =>
    normalizedNiche.includes(keyword)
  );
  return matchingHue?.[1] ?? "rgb(var(--glow-indigo))";
}

export default function CreatorsPage() {
  const [creators, setCreators] = useState<CreatorRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api<CreatorRow[]>("/creators?limit=20")
      .then(({ data }) => {
        setCreators(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <PublicShell hues={["indigo", "rose", "teal"]} intensity={0.32}>
      <div className="mx-auto max-w-7xl">
        <header className="mb-10 max-w-2xl">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.24em] text-[#f2a33a]">
            The talent network
          </p>
          <h1 className="public-route-title">Browse Creators</h1>
          <p className="mt-5 text-lg leading-8 text-[#f7f3ec]/70">
            Discover talented creators for your next project.
          </p>
        </header>

        {loading ? (
          <div className="py-24 text-center" role="status" aria-label="Loading creators">
            <div className="creator-orbital" aria-hidden="true" />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {creators.map((creator) => {
              const niche = creator.niches?.[0] ?? "Creator";
              const glow = getCreatorGlow(niche);
              return (
                <article
                  key={creator.id}
                  className="creator-card p-6"
                  style={{ "--creator-glow": glow } as React.CSSProperties}
                >
                  <Link href={`/creators/${creator.id}`} className="block">
                    <div className="mb-5 flex items-center gap-4">
                      <div className="creator-card__avatar" aria-hidden="true">
                        {creator.handle?.charAt(0).toUpperCase() ?? "C"}
                      </div>
                      <div>
                        <h2 className="font-semibold text-[#f7f3ec]">{creator.handle}</h2>
                        <p className="text-xs uppercase tracking-wider text-[#f7f3ec]/55">
                          {niche}
                        </p>
                      </div>
                    </div>
                    <p className="mb-5 line-clamp-2 min-h-12 text-sm leading-6 text-[#f7f3ec]/68">
                      {creator.bio ?? "No bio available."}
                    </p>
                    <div className="flex items-center justify-between text-xs text-[#f7f3ec]/52">
                      <span>{creator.ratingAvg ?? 0} ★</span>
                      <span>{creator.ratingCount ?? 0} reviews</span>
                    </div>
                  </Link>
                </article>
              );
            })}
            {creators.length === 0 && (
              <div className="creator-empty col-span-full py-20 text-center text-[#f7f3ec]/60">
                No creators available.
              </div>
            )}
          </div>
        )}
      </div>
    </PublicShell>
  );
}
