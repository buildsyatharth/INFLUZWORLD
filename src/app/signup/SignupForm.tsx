"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const INPUT_CLASS =
  "w-full rounded-xl border border-[#CBD5E1] bg-white px-4 py-3 text-[#0F172A] placeholder:text-slate-400 transition-all focus:border-[#082567] focus:outline-none focus:ring-2 focus:ring-[#082567]/15 dark:border-[#2C303A] dark:bg-[#1A1D24] dark:text-white dark:placeholder:text-slate-400 dark:focus:border-[#082567] dark:focus:ring-2 dark:focus:ring-[#082567]/30";

export function SignupForm() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "creator",
    displayName: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { register } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreedTerms) {
      setError("Please agree to the Terms & Conditions and Privacy Policy.");
      return;
    }
    setError("");
    setIsLoading(true);
    const res = await register(formData);
    setIsLoading(false);
    if (!res.success) {
      setError(res.error ?? "Signup failed.");
      return;
    }
    router.push("/dashboard");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <label className="text-xs font-medium text-[#0F172A] dark:text-slate-300">
          Full Name
        </label>
        <input
          className={INPUT_CLASS}
          placeholder="John Doe"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        />
      </div>
      <div className="space-y-2">
        <label className="text-xs font-medium text-[#0F172A] dark:text-slate-300">
          Email Address
        </label>
        <input
          type="email"
          className={INPUT_CLASS}
          placeholder="you@example.com"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
        />
      </div>
      <div className="space-y-2">
        <label className="text-xs font-medium text-[#0F172A] dark:text-slate-300">
          Password
        </label>
        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            className={`${INPUT_CLASS} pr-11`}
            placeholder="••••••••"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label="Toggle password visibility"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 transition-colors hover:text-[#082567] dark:text-slate-400 dark:hover:text-white"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
      <div className="space-y-2">
        <label className="text-xs font-medium text-[#0F172A] dark:text-slate-300">
          Role
        </label>
        <select
          className={INPUT_CLASS}
          value={formData.role}
          onChange={(e) => setFormData({ ...formData, role: e.target.value })}
        >
          <option value="brand">Brand</option>
          <option value="creator">Creator</option>
          <option value="freelancer">Freelancer</option>
        </select>
      </div>
      {error && (
        <div className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400">
          {error}
        </div>
      )}
      <label className="flex cursor-pointer select-none items-start gap-2.5 text-xs leading-snug text-slate-600 dark:text-slate-300">
        <input
          type="checkbox"
          required
          checked={agreedTerms}
          onChange={(e) => setAgreedTerms(e.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 rounded border border-[#CBD5E1] accent-[#082567] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#082567]/30 dark:border-[#2C303A]"
        />
        <span>
          I agree to the{" "}
          <Link
            href="/terms"
            className="font-semibold text-[#082567] underline underline-offset-2 hover:opacity-80 dark:text-[#2EF2C9]"
          >
            Terms &amp; Conditions
          </Link>{" "}
          and{" "}
          <Link
            href="/privacy"
            className="font-semibold text-[#082567] underline underline-offset-2 hover:opacity-80 dark:text-[#2EF2C9]"
          >
            Privacy Policy
          </Link>
        </span>
      </label>
      <button
        type="submit"
        disabled={isLoading || !agreedTerms}
        className="w-full rounded-lg bg-[#082567] py-4 font-medium text-white transition-all hover:bg-[#0D348C] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isLoading ? "Creating account…" : "Create Account"}
      </button>
    </form>
  );
}
