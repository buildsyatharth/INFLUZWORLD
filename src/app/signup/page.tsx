export const instant = false;

import Link from "next/link";
import { SignupForm } from "./SignupForm";

export default function SignupPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-[#0A0B0F] text-slate-900 dark:text-slate-100 flex items-center justify-center">
      <div className="glass-card p-8 md:p-10 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 bg-sapphire/10 text-sapphire-600 dark:text-sapphire-400 shadow-sapphire/20">
            <span className="text-2xl">IW</span>
          </div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">Create Account</h2>
          <p className="text-sans text-xs text-slate-500 dark:text-slate-400 mt-1 uppercase tracking-widest">Join InfluzWorld</p>
        </div>
        <SignupForm />
        <p className="text-xs text-alabaster/40 text-center mt-4 text-slate-500 dark:text-slate-400">
          Already have an account?{" "}
          <Link href="/login" className="text-sapphire-600 dark:text-sapphire-400 hover:text-sapphire-500 dark:hover:text-sapphire-300 font-medium">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}