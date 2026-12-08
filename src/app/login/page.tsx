"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { loadStore, setActiveUser, UserProfile } from "@/lib/frontendStore";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const signInUser = (user: UserProfile) => {
    setActiveUser(user);
    if (user.role === "BRAND") {
      router.push("/dashboard/brand");
    } else {
      router.push("/dashboard/studio");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const store = loadStore();
    const matched = store.users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (!matched) {
      setError(
        "No account found for that email. Use a quick pitch login below or Sign Up."
      );
      return;
    }
    signInUser(matched);
  };

  const quickLogin = (demoEmail: string) => {
    const store = loadStore();
    const matched = store.users.find((u) => u.email === demoEmail);
    if (matched) signInUser(matched);
  };

  return (
    <div className="min-h-screen bg-obsidian-950 text-ivory">
      <Navbar />

      <main className="mx-auto max-w-lg px-6 py-16">
        <div className="border champagne-border bg-obsidian-900 p-8 sm:p-10">
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-champagne-400">
            MEMBER ACCESS
          </p>
          <h1 className="mt-2 font-serif text-4xl text-ivory">
            Sign In to INFLUZWORLD
          </h1>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-slateMuted">
                Registered Email
              </label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="brand@influzworld.in"
                className="mt-2 w-full border hairline-border bg-obsidian-950 px-3.5 py-3 text-sm text-ivory focus:border-champagne-400 focus:outline-none"
              />
            </div>

            {error && (
              <p className="border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full border border-champagne-400 bg-champagne-400 py-3.5 text-xs font-medium uppercase tracking-[0.22em] text-obsidian-950 transition hover:bg-champagne-300"
            >
              Enter Workspace
            </button>
          </form>

          {/* Instant 1-Click Role Switcher for Live Pitching */}
          <div className="mt-8 border-t hairline-border pt-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-champagne-400">
              INSTANT ROLE ACCESS (FOR LIVE WALKTHROUGH)
            </p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => quickLogin("brand@influzworld.in")}
                className="border hairline-border bg-obsidian-950 py-2.5 font-mono text-[11px] uppercase tracking-wider text-ivory hover:border-champagne-400"
              >
                Brand
              </button>
              <button
                type="button"
                onClick={() => quickLogin("creator@influzworld.in")}
                className="border hairline-border bg-obsidian-950 py-2.5 font-mono text-[11px] uppercase tracking-wider text-ivory hover:border-champagne-400"
              >
                Creator
              </button>
              <button
                type="button"
                onClick={() => quickLogin("editor@influzworld.in")}
                className="border hairline-border bg-obsidian-950 py-2.5 font-mono text-[11px] uppercase tracking-wider text-ivory hover:border-champagne-400"
              >
                Video Editor
              </button>
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-slateMuted">
            New to INFLUZWORLD?{" "}
            <Link href="/signup" className="text-champagne-300 underline">
              Create an account
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}