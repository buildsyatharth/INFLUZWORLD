"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { SignupForm } from "@/app/signup/SignupForm";

export default function AuthPage() {
  const [mode, setMode] = useState<"login" | "signup">("signup");

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0b0b0b] p-6 text-[#f7f3ec]">
      <div className="max-w-md w-full text-center space-y-6">
        <h1 className="text-4xl font-serif font-light italic tracking-wide">
          Welcome to Influzworld
        </h1>
        <div className="flex justify-center gap-2 border-b pb-4">
          <button
            onClick={() => setMode("login")}
            className={`px-4 py-2 text-sm font-medium transition-colors ${
              mode === "login"
                ? "text-[#b08968] border-b-2 border-[#b08968]"
                : "text-[#f7f3ec]/50"
            }`}
          >
            Log in
          </button>
          <button
            onClick={() => setMode("signup")}
            className={`px-4 py-2 text-sm font-medium transition-colors ${
              mode === "signup"
                ? "text-[#b08968] border-b-2 border-[#b08968]"
                : "text-[#f7f3ec]/50"
            }`}
          >
            Create account
          </button>
        </div>
        {mode === "login" ? <LoginForm /> : <SignupForm />}
        <Link
          href="/"
          className="text-[#b08968] underline underline-offset-4 hover:text-[#a37653] text-sm"
        >
          ← Back to home
        </Link>
      </div>
    </div>
  );
}

function LoginForm() {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!data.ok) {
        setError(data.error?.message || "Login failed.");
      } else {
        router.push("/dashboard");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 text-left">
      <div className="space-y-2">
        <label className="text-xs font-medium text-[#f7f3ec]/70">
          Email Address
        </label>
        <input
          type="email"
          className="w-full px-4 py-3 rounded-lg border border-[#f7f3ec]/20 bg-white/5 text-[#f7f3ec] focus:outline-none focus:ring-2 focus:ring-[#b08968] transition-all"
          placeholder="you@example.com"
          value={formData.email}
          onChange={(e) =>
            setFormData({ ...formData, email: e.target.value })
          }
        />
      </div>
      <div className="space-y-2">
        <label className="text-xs font-medium text-[#f7f3ec]/70">Password</label>
        <input
          type="password"
          className="w-full px-4 py-3 rounded-lg border border-[#f7f3ec]/20 bg-white/5 text-[#f7f3ec] focus:outline-none focus:ring-2 focus:ring-[#b08968] transition-all"
          placeholder="••••••••"
          value={formData.password}
          onChange={(e) =>
            setFormData({ ...formData, password: e.target.value })
          }
        />
      </div>
      {error && (
        <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {error}
        </div>
      )}
      <button
        type="submit"
        disabled={isLoading}
        className="w-full py-4 rounded-lg bg-[#b08968] text-white font-medium transition-all hover:bg-[#a37653] disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isLoading ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
