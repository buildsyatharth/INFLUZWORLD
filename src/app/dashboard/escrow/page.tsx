'use client';

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function EscrowPage() {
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
              <span className="px-3 py-1.5 rounded-full bg-slate-200 dark:bg-[#14161C] border border-slate-200 dark:border-[#242832] text-[10px] font-medium uppercase tracking-wider">
                Escrow & Payouts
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
      <main className="flex-1 max-w-7xl mx-auto px-4 py-12">
        <div className="text-center">
          <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 bg-rose/10 text-rose-600 dark:text-rose-400 shadow-rose/20">
            <span className="text-3xl">$</span>
          </div>
          <h1 className="font-display text-[clamp(2rem,5vw,3rem)] font-bold text-slate-900 dark:text-slate-100 tracking-tighter mb-4">
            Escrow & Payouts
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            View balances, pending payouts, and release funds.
          </p>
        </div>
      </main>
    </div>
  );
}