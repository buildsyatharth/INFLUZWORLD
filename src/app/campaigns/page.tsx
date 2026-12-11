'use client';

import Link from "next/link";
import { useState, useEffect } from "react";
import { api } from "@/services/apiClient";

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api<any[]>("/campaigns?status=open")
      .then(({ data }) => {
        setCampaigns(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-white dark:bg-[#0A0B0F] text-slate-900 dark:text-slate-100 transition-colors duration-300 flex flex-col">
      <nav className="sticky top-0 z-40 border-b border-slate-200 dark:border-[#242832] bg-slate-50/50 dark:bg-[#0A0B0F]/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="font-display font-bold text-xl text-sapphire-600 dark:text-sapphire-400 tracking-tighter">
              InfluzWorld
            </Link>
            <div className="hidden md:flex items-center gap-4 text-sm text-slate-600 dark:text-slate-400">
              <Link href="/" className="hover:text-sapphire-600 dark:hover:text-sapphire-400">Home</Link>
              <Link href="/campaigns" className="text-sapphire-600 dark:text-sapphire-400 font-medium">Campaigns</Link>
              <Link href="/creators" className="hover:text-sapphire-600 dark:hover:text-sapphire-400">Creators</Link>
            </div>
          </div>
        </div>
      </nav>
      <main className="flex-1 max-w-7xl mx-auto px-4 py-12">
        <div className="mb-8">
          <h1 className="font-display text-[clamp(2rem,5vw,3rem)] font-bold text-slate-900 dark:text-slate-100 tracking-tighter mb-2">
            Browse Campaigns
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400">
            Find campaigns that match your creative vision.
          </p>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <div className="w-10 h-10 rounded-full bg-sapphire-600 flex items-center justify-center text-[10px] font-bold text-white animate-spin mx-auto">IW</div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {campaigns.map((campaign: any) => (
              <div key={campaign.id} className="rounded-2xl border border-slate-200 dark:border-[#242832] bg-white dark:bg-[#11131A] p-6 hover:border-sapphire/50 transition-colors">
                <Link href={`/campaigns/${campaign.id}`} className="block">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-slate-900 dark:text-slate-100 group-hover:text-sapphire-600 dark:group-hover:text-sapphire-400 transition-colors">
                      {campaign.title}
                    </h3>
                    <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-sapphire/10 text-sapphire-600">
                      {campaign.status}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-3 line-clamp-2">{campaign.objective}</p>
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>₹{(campaign as any).budgetInr?.toLocaleString("en-IN") ?? "—"}</span>
                    <span>{campaign.niche}</span>
                  </div>
                </Link>
              </div>
            ))}
            {campaigns.length === 0 && (
              <div className="col-span-3 py-20 text-center text-slate-400">
                No campaigns available.
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}