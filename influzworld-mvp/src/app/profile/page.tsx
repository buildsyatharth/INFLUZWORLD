'use client';

import Link from "next/link";

export default function ProfilePage() {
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
              <Link href="/creators" className="hover:text-sapphire-600 dark:hover:text-sapphire-400">Creators</Link>
              <Link href="/profile" className="text-sapphire-600 dark:text-sapphire-400 font-medium">Profile</Link>
            </div>
          </div>
        </div>
      </nav>
      <main className="flex-1 max-w-7xl mx-auto px-4 py-12">
        <div className="text-center">
          <div className="w-20 h-20 rounded-full bg-slate-200 dark:bg-[#14161C] flex items-center justify-center mx-auto mb-6 text-3xl font-medium text-slate-600 dark:text-slate-400">
            C
          </div>
          <h1 className="font-display text-[clamp(2rem,5vw,3rem)] font-bold text-slate-900 dark:text-slate-100 tracking-tighter mb-2">
            Creator Profile
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400">Demo Creator</p>
        </div>

        <div className="max-w-2xl mx-auto">
          <div className="rounded-2xl border border-slate-200 dark:border-[#242832] bg-white dark:bg-[#11131A] p-8">
            <h2 className="font-display font-bold text-slate-900 dark:text-slate-100 mb-6">About</h2>
            <p className="text-slate-600 dark:text-slate-400 mb-6">
              Passionate creator specializing in visual storytelling and brand collaborations.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-3">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Location</p>
                <p className="text-slate-900 dark:text-slate-100">Mumbai, India</p>
              </div>
              <div className="space-y-3">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Languages</p>
                <p className="text-slate-900 dark:text-slate-100">Hindi, English</p>
              </div>
              <div className="space-y-3">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Niche</p>
                <p className="text-slate-900 dark:text-slate-100">Fashion & Lifestyle</p>
              </div>
              <div className="space-y-3">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Platform</p>
                <p className="text-slate-900 dark:text-slate-100">Instagram, YouTube</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}