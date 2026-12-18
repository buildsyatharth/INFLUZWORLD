"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { roleLabel } from "@/lib/roles";

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push("/auth?tab=login");
    router.refresh();
  };

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900 transition-colors duration-300 dark:bg-[#0A0B0F] dark:text-slate-100">
      <nav className="sticky top-0 z-40 border-b border-slate-200 bg-slate-50/50 backdrop-blur-md dark:border-[#242832] dark:bg-[#0A0B0F]/80">
        <div className="mx-auto max-w-7xl px-4">
          <div className="flex h-16 items-center justify-between">
            <Link
              href="/"
              className="font-display text-xl font-bold tracking-tighter text-sapphire-600 dark:text-sapphire-400"
            >
              InfluzWorld
            </Link>
            <div className="flex items-center gap-4">
              <span className="rounded-full border border-slate-200 bg-slate-200 px-3 py-1.5 text-[10px] font-medium uppercase tracking-wider text-slate-600 dark:border-[#242832] dark:bg-[#14161C] dark:text-slate-300">
                Settings
              </span>
              <Link
                href="/dashboard"
                className="font-medium text-sapphire-600 hover:text-sapphire-500 dark:text-sapphire-400"
              >
                Dashboard
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="font-medium text-red-400 hover:text-red-500"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-12">
        <div className="text-center">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-slate-200/60 text-slate-600 dark:text-slate-400">
            <span className="text-3xl">S</span>
          </div>
          <h1 className="font-display text-[clamp(2rem,5vw,3rem)] font-bold tracking-tighter text-slate-900 dark:text-slate-100">
            Settings
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-slate-600 dark:text-slate-400">
            Profile details and account preferences.
          </p>
        </div>

        <div className="mx-auto max-w-lg">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-8 dark:border-[#242832] dark:bg-[#11131A]">
            <h2 className="mb-6 font-display font-bold text-slate-900 dark:text-slate-100">
              Account
            </h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-slate-900 dark:text-slate-100">Name</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {user?.name ?? "Demo User"}
                  </p>
                </div>
                <p className="text-sm font-medium text-sapphire-600 dark:text-sapphire-400">
                  Edit
                </p>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-slate-900 dark:text-slate-100">Email</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {user?.email ?? "demo@example.com"}
                  </p>
                </div>
                <p className="text-sm font-medium text-sapphire-600 dark:text-sapphire-400">
                  Edit
                </p>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-slate-900 dark:text-slate-100">Role</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {roleLabel(user?.role)}
                  </p>
                  <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                    Your role is set when you sign up.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
