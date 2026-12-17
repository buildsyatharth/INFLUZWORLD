'use client';

import Link from "next/link";
import { useState, useEffect } from "react";
import { api } from "@/services/apiClient";

type CreatorRow = {
  id: string;
  handle: string;
  niche?: string | null;
  bio?: string | null;
  ratingAvg?: number | null;
  ratingCount?: number | null;
};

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
    <div className="min-h-screen bg-white dark:bg-[#0A0B0F] text-slate-900 dark:text-slate-100 transition-colors duration-300 flex flex-col">
      <nav className="sticky top-0 z-40 border-b border-slate-200 dark:border-[#242832] bg-slate-50/50 dark:bg-[#0A0B0F]/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="font-display font-bold text-xl text-sapphire-600 dark:text-sapphire-400 tracking-tighter">
              InfluzWorld
            </Link>
            <div className="hidden md:flex items-center gap-4 text-sm text-slate-600 dark:text-slate-400">
              <Link href="/" className="hover:text-sapphire-600 dark:hover:text-sapphire-400">Home</Link>
              <Link href="/campaigns" className="hover:text-sapphire-600 dark:hover:text-sapphire-400">Campaigns</Link>
              <Link href="/creators" className="text-sapphire-600 dark:text-sapphire-400 font-medium">Creators</Link>
            </div>
          </div>
        </div>
      </nav>
      <main className="flex-1 max-w-7xl mx-auto px-4 py-12">
        <div className="mb-8">
          <h1 className="font-display text-[clamp(2rem,5vw,3rem)] font-bold text-slate-900 dark:text-slate-100 tracking-tighter mb-2">
            Browse Creators
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400">
            Discover talented creators for your next project.
          </p>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <div className="w-10 h-10 rounded-full bg-sapphire-600 flex items-center justify-center text-[10px] font-bold text-white animate-spin mx-auto">IW</div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {creators.map((creator) => (
              <div key={creator.id} className="rounded-2xl border border-slate-200 dark:border-[#242832] bg-white dark:bg-[#11131A] p-6 hover:border-sapphire/50 transition-colors">
                <Link href={`/creators/${creator.id}`} className="block">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-[#14161C] flex items-center justify-center text-sm font-medium text-slate-600 dark:text-slate-400">
                      {creator.handle?.charAt(0) ?? "C"}
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900 dark:text-slate-100">{creator.handle}</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider">{creator.niche ?? "Creator"}</p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-4 line-clamp-2">{creator.bio ?? "No bio available."}</p>
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>{creator.ratingAvg ?? 0} ★</span>
                    <span>{creator.ratingCount ?? 0} reviews</span>
                  </div>
                </Link>
              </div>
            ))}
            {creators.length === 0 && (
              <div className="col-span-3 py-20 text-center text-slate-400">
                No creators available.
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}