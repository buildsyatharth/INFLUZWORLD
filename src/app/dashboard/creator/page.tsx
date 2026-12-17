'use client';

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useState, useEffect } from "react";
import { api } from "@/services/apiClient";

type CampaignRow = {
  id: string;
  title: string;
  status: string;
  objective: string;
};

export default function CreatorDashboard() {
  const { user } = useAuth();
  const [campaigns, setCampaigns] = useState<CampaignRow[]>([]);

  useEffect(() => {
    api<CampaignRow[]>("/campaigns?status=open").then(({ data }) => setCampaigns(data)).catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-white dark:bg-[#0A0B0F] text-slate-900 dark:text-slate-100 transition-colors duration-300 flex flex-col">
      <nav className="sticky top-0 z-40 border-b border-slate-200 dark:border-[#242832] bg-slate-50/50 dark:bg-[#0A0B0F]/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="font-display font-bold text-xl text-sapphire-600 dark:text-sapphire-400 tracking-tighter">
              InfluzWorld
            </Link>
            <div className="flex items-center gap-4">
              <span className="px-3 py-1.5 rounded-full bg-slate-200 dark:bg-[#14161C] border border-slate-200 dark:border-[#242832] text-[10px] font-medium uppercase tracking-wider">
                Creator Portal
              </span>
              <Link href="/dashboard" className="text-sapphire-600 dark:text-sapphire-400 hover:text-sapphire-500 font-medium">Switch Role</Link>
              <Link href="/dashboard/settings" className="text-sapphire-600 dark:text-sapphire-400 hover:text-sapphire-500 font-medium">Settings</Link>
              <button
                onClick={async () => {
                  await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
                  window.location.href = "/login";
                }}
                className="text-red-400 hover:text-red-500 font-medium"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>
      <main className="flex-1 max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-[clamp(1.75rem,5vw,2.5rem)] font-bold text-slate-900 dark:text-slate-100 tracking-tighter mb-1">
              Creator Dashboard
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Welcome back, {user?.name ?? "Creator"}
            </p>
          </div>
          <Link href="/profile" className="bg-cyan-500 text-alabaster px-6 py-3 rounded-xl font-medium hover:bg-cyan-400 transition-colors">
            My Profile
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="p-5 rounded-2xl border border-slate-200 dark:border-[#242832] bg-slate-50 dark:bg-[#11131A]">
            <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Available Campaigns</p>
            <p className="text-2xl font-display font-bold text-slate-900 dark:text-slate-100">{campaigns.length}</p>
          </div>
          <div className="p-5 rounded-2xl border border-slate-200 dark:border-[#242832] bg-slate-50 dark:bg-[#11131A]">
            <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Active Assignments</p>
            <p className="text-2xl font-display font-bold text-slate-900 dark:text-slate-100">0</p>
          </div>
          <div className="p-5 rounded-2xl border border-slate-200 dark:border-[#242832] bg-slate-50 dark:bg-[#11131A]">
            <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Total Earned</p>
            <p className="text-2xl font-display font-bold text-slate-900 dark:text-slate-100">₹0</p>
          </div>
          <div className="p-5 rounded-2xl border border-slate-200 dark:border-[#242832] bg-slate-50 dark:bg-[#11131A]">
            <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Rating</p>
            <p className="text-2xl font-display font-bold text-slate-900 dark:text-slate-100">0 ★</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <section className="rounded-2xl border border-slate-200 dark:border-[#242832] bg-slate-50 dark:bg-[#11131A] p-6">
            <h2 className="font-display font-bold text-slate-900 dark:text-slate-100 mb-6 flex items-center gap-2">
              <span className="w-6 h-6 bg-cyan/10 text-cyan-600 rounded flex items-center justify-center text-xs">🎯</span>
              Available Campaigns
            </h2>
            <div className="space-y-3">
              {campaigns.map((campaign) => (
                <div key={campaign.id} className="p-3 rounded-xl border border-slate-200/50 dark:border-[#242832]/50 hover:border-cyan/50 transition-colors">
                  <Link href={`/campaigns/${campaign.id}`} className="block">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-semibold text-slate-900 dark:text-slate-100 group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors">
                        {campaign.title}
                      </h3>
                      <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-cyan/10 text-cyan-600">
                        {campaign.status}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mb-3 line-clamp-2">{campaign.objective}</p>
                  </Link>
                </div>
              ))}
              {campaigns.length === 0 && (
                <div className="py-8 text-center text-slate-400 text-sm">No campaigns available.</div>
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 dark:border-[#242832] bg-slate-50 dark:bg-[#11131A] p-6">
            <h2 className="font-display font-bold text-slate-900 dark:text-slate-100 mb-6 flex items-center gap-2">
              <span className="w-6 h-6 bg-amber/10 text-amber-600 rounded flex items-center justify-center text-xs">📋</span>
              My Assignments
            </h2>
            <div className="space-y-3">
              <div className="py-8 text-center text-slate-400 text-sm">No assignments yet.</div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}