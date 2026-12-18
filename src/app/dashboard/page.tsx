'use client';

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-white dark:bg-[#0A0B0F] text-slate-900 dark:text-slate-100 transition-colors duration-300 flex flex-col">
      <nav className="sticky top-0 z-40 border-b border-slate-200 dark:border-[#242832] bg-slate-50/50 dark:bg-[#0A0B0F]/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="font-display font-bold text-xl text-sapphire-600 dark:text-sapphire-400 tracking-tighter">
              InfluzWorld
            </Link>
            <div className="flex items-center gap-4">
              {user ? (
                <div className="hidden md:flex items-center gap-4 text-sm text-slate-600 dark:text-slate-400">
                  <span className="px-3 py-1.5 rounded-full bg-slate-200 dark:bg-[#14161C] border border-slate-200 dark:border-[#242832] text-[10px] font-medium uppercase tracking-wider">
                    {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                  </span>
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
              ) : (
                <Link href="/auth" className="bg-sapphire text-alabaster px-5 py-2 rounded-xl font-medium hover:bg-cyan transition-colors">Sign In</Link>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main className="flex-1 max-w-7xl mx-auto px-4 py-12">
        <div className="text-center mb-16">
          <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 bg-sapphire/10 text-sapphire-600 dark:text-sapphire-400 shadow-sapphire/20">
            <span className="text-3xl">IW</span>
          </div>
          <h1 className="font-display text-[clamp(2rem,5vw,3rem)] font-bold text-slate-900 dark:text-slate-100 tracking-tighter mb-4">
            Choose Your Role
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Select your role to access your personalized dashboard and start collaborating.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-4xl mx-auto">
          <Link
            href="/dashboard/brand"
            className="group block p-8 rounded-2xl border border-slate-200 dark:border-[#242832] bg-slate-50 dark:bg-[#11131A] hover:border-sapphire/50 hover:bg-sapphire/5 transition-colors duration-300 text-left"
          >
            <div className="w-12 h-12 bg-sapphire-600 rounded-xl flex items-center justify-center text-white mb-4 group-hover:bg-cyan transition-colors">
              <span className="text-2xl">B</span>
            </div>
            <h3 className="font-display font-bold text-slate-900 dark:text-slate-100 mb-2">I&apos;m a Brand</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">Manage campaigns, view assignments, track payouts</p>
            <span className="text-xs font-medium text-sapphire-600 dark:text-sapphire-400 uppercase tracking-wider">→ Enter Brand Portal</span>
          </Link>

          <Link
            href="/dashboard/creator"
            className="group block p-8 rounded-2xl border border-slate-200 dark:border-[#242832] bg-slate-50 dark:bg-[#11131A] hover:border-sapphire/50 hover:bg-sapphire/5 transition-colors duration-300 text-left"
          >
            <div className="w-12 h-12 bg-cyan-500 rounded-xl flex items-center justify-center text-white mb-4 group-hover:bg-cyan/80 transition-colors">
              <span className="text-2xl">C</span>
            </div>
            <h3 className="font-display font-bold text-slate-900 dark:text-slate-100 mb-2">I&apos;m a Creator</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">Browse campaigns, apply, view active assignments</p>
            <span className="text-xs font-medium text-cyan-500 dark:text-cyan-400 uppercase tracking-wider">→ Enter Creator Portal</span>
          </Link>

          <Link
            href="/dashboard/freelancer"
            className="group block p-8 rounded-2xl border border-slate-200 dark:border-[#242832] bg-slate-50 dark:bg-[#11131A] hover:border-sapphire/50 hover:bg-sapphire/5 transition-colors duration-300 text-left"
          >
            <div className="w-12 h-12 bg-amber-500 rounded-xl flex items-center justify-center text-white mb-4 group-hover:bg-amber-400 transition-colors">
              <span className="text-2xl">F</span>
            </div>
            <h3 className="font-display font-bold text-slate-900 dark:text-slate-100 mb-2">I&apos;m a Freelancer</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">View freelance jobs, manage assignments</p>
            <span className="text-xs font-medium text-amber-500 dark:text-amber-400 uppercase tracking-wider">→ Enter Freelancer Portal</span>
          </Link>

          <Link
            href="/dashboard/escrow"
            className="group block p-8 rounded-2xl border border-slate-200 dark:border-[#242832] bg-slate-50 dark:bg-[#11131A] hover:border-sapphire/50 hover:bg-sapphire/5 transition-colors duration-300 text-left"
          >
            <div className="w-12 h-12 bg-rose-500 rounded-xl flex items-center justify-center text-white mb-4 group-hover:bg-rose-400 transition-colors">
              <span className="text-2xl">$</span>
            </div>
            <h3 className="font-display font-bold text-slate-900 dark:text-slate-100 mb-2">Escrow & Payouts</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">View balances, pending payouts, release funds</p>
            <span className="text-xs font-medium text-rose-500 dark:text-rose-400 uppercase tracking-wider">→ Manage Funds</span>
          </Link>

          <Link
            href="/dashboard/settings"
            className="group block p-8 rounded-2xl border border-slate-200 dark:border-[#242832] bg-slate-50 dark:bg-[#11131A] hover:border-sapphire/50 hover:bg-sapphire/5 transition-colors duration-300 text-left"
          >
            <div className="w-12 h-12 bg-slate-600 rounded-xl flex items-center justify-center text-white mb-4 group-hover:bg-slate-500 transition-colors">
              <span className="text-2xl">S</span>
            </div>
            <h3 className="font-display font-bold text-slate-900 dark:text-slate-100 mb-2">Settings</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">Profile settings, change role, logout</p>
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400 uppercase tracking-wider">→ User Settings</span>
          </Link>
        </div>
      </main>
    </div>
  );
}