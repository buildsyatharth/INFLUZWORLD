"use client";

import { useState, useEffect, useRef, useSyncExternalStore } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { SmartImage } from "@/components/shared/SmartImage";
import { useAuth } from "@/context/AuthContext";

import "./auth-aesthetics.css";

export const instant = false;

const FILM_GRAIN = `url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noise%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.7%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noise)%22 opacity=%220.5%22/%3E%3C/svg%3E")`;

const ROLE_ICONS: Record<string, React.ReactNode> = {
  creator: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 12a9 9 0 0 1-9 9m9-9a9 9 0 0 0-9-9" />
      <path d="M12 3a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" />
    </svg>
  ),
  freelancer: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M16 7v6m0 0l-4 4m4-4-4-4" />
      <path d="M12 22h1" />
    </svg>
  ),
  brand: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 3v18h18V3H3z" />
      <path d="M3 9h18" />
    </svg>
  ),
};

type SignupRole = "creator" | "freelancer" | "brand";

type RoleTheme = {
  label: string;
  accentColor: string;
  borderColor: string;
  tintBg: string;
  gradient: string;
};

const ROLE_THEMES: Record<SignupRole, RoleTheme> = {
  creator: {
    label: "Creator",
    accentColor: "#E0679B",
    borderColor: "#E0679B",
    tintBg: "rgba(194,65,122,0.15)",
    gradient:
      "radial-gradient(circle at 18% 78%, rgba(224,63,140,0.58) 0%, rgba(190,42,120,0.32) 30%, transparent 68%), radial-gradient(circle at 84% 12%, rgba(157,42,112,0.28) 0%, transparent 56%)",
  },
  freelancer: {
    label: "Freelancer",
    accentColor: "#6C7BF2",
    borderColor: "#6C7BF2",
    tintBg: "rgba(76,94,214,0.20)",
    gradient:
      "radial-gradient(circle at 18% 78%, rgba(76,94,214,0.62) 0%, rgba(52,62,170,0.38) 32%, transparent 70%), radial-gradient(circle at 84% 12%, rgba(63,81,201,0.30) 0%, transparent 58%)",
  },
  brand: {
    label: "Brand",
    accentColor: "#F2A33A",
    borderColor: "#F2A33A",
    tintBg: "rgba(242,163,58,0.15)",
    gradient:
      "radial-gradient(circle at 18% 78%, rgba(242,163,58,0.56) 0%, rgba(214,111,42,0.34) 30%, transparent 68%), radial-gradient(circle at 84% 12%, rgba(242,163,58,0.26) 0%, transparent 56%)",
  },
};

const SIGNUP_ROLES: SignupRole[] = ["creator", "freelancer", "brand"];
const ROLE_OPTIONS = SIGNUP_ROLES.map((value) => ({
  value,
  ...ROLE_THEMES[value],
}));

export default function AuthPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { login, register: registerAccount } = useAuth();

  const urlRole = searchParams.get("role");
  const urlTab = searchParams.get("tab");

  const initialMode: "login" | "signup" =
    urlTab === "signup" || urlRole ? "signup" : "login";
  const initialRole: SignupRole =
    urlRole === "editor"
      ? "freelancer"
      : ["creator", "freelancer", "brand"].includes(urlRole || "")
        ? (urlRole as SignupRole)
        : "creator";

  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [role, setRole] = useState<SignupRole>(initialRole);

  // Keep formData.role in sync with the selected radio role.
  useEffect(() => {
    setSignupFormData((prev) => ({ ...prev, role }));
  }, [role]);

  const prevModeRef = useRef<"login" | "signup">(initialMode);
  const [exit, setExit] = useState(false);
  const [enter, setEnter] = useState(false);

  // Crossfade/slide transition between tabs
  useEffect(() => {
    if (prevModeRef.current === mode) return;
    setExit(true);
    const t = setTimeout(() => {
      setExit(false);
      setEnter(true);
      const t2 = setTimeout(() => setEnter(false), 250);
      return () => clearTimeout(t2);
    }, 120);
    return () => clearTimeout(t);
  }, [mode]);

  useEffect(() => {
    prevModeRef.current = mode;
  }, [mode]);

  /* ---------- Login form ---------- */
  const [loginFormData, setLoginFormData] = useState({ email: "", password: "" });
  const [loginError, setLoginError] = useState("");
  const [loginIsLoading, setLoginIsLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState<"creator" | "freelancer" | null>(
    null,
  );

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setLoginIsLoading(true);
    const res = await login(loginFormData.email, loginFormData.password);
    setLoginIsLoading(false);
    if (!res.success) {
      setLoginError(res.error ?? "Login failed.");
      return;
    }
    router.push("/dashboard");
  };

  const handleDemoLogin = async (kind: "creator" | "freelancer") => {
    setLoginError("");
    setDemoLoading(kind);
    const email =
      kind === "creator"
        ? "demo.creator@influzworld.dev"
        : "demo.freelancer@influzworld.dev";
    const res = await login(email, "password123");
    setDemoLoading(null);
    if (!res.success) {
      setLoginError(res.error ?? "Demo sign-in failed.");
      return;
    }
    router.push("/dashboard");
  };

  /* ---------- Signup form ---------- */
  const [signupFormData, setSignupFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "creator",
    displayName: "",
  });
  const [signupError, setSignupError] = useState("");
  const [signupIsLoading, setSignupIsLoading] = useState(false);

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSignupError("");
    setSignupIsLoading(true);
    const res = await registerAccount(signupFormData);
    setSignupIsLoading(false);
    if (!res.success) {
      setSignupError(res.error ?? "Signup failed.");
      return;
    }
    router.push("/dashboard");
  };

  const subtitle =
    mode === "login"
      ? "Log in to continue your campaigns."
      : "Create your account in under a minute.";

  const reducedMotion = useSyncExternalStore(
    (onStoreChange) => {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      mq.addEventListener("change", onStoreChange);
      return () => mq.removeEventListener("change", onStoreChange);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );

  return (
    <div
      className="auth-cinematic relative min-h-svh overflow-hidden"
    >
      {/* Background layers (shared across both halves — no vertical seam) */}
      <div
        className="absolute left-0 top-0 h-[100svh] w-[65vw] pointer-events-none opacity-55"
        style={{
          maskImage: "linear-gradient(to right, black 40%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to right, black 40%, transparent 100%)",
        }}
      >
        <SmartImage src="/images/hero-mountains.jpg" className="object-cover w-full h-full" />
      </div>
      <div
        className="absolute inset-0 pointer-events-none opacity-70"
        style={{
          background:
            "radial-gradient(circle at 72% 44%, rgba(31,138,138,0.22), transparent 30%), radial-gradient(circle at 56% 58%, rgba(59,75,168,0.26), transparent 38%)",
        }}
        aria-hidden="true"
      />
      {SIGNUP_ROLES.map((accentRole) => (
        <motion.div
          key={accentRole}
          data-testid={`auth-role-accent-${accentRole}`}
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{ background: ROLE_THEMES[accentRole].gradient }}
          initial={false}
          animate={{ opacity: mode === "signup" && role === accentRole ? 1 : 0 }}
          transition={
            reducedMotion
              ? { duration: 0 }
              : { duration: 0.8, ease: "easeInOut" }
          }
        />
      ))}
      <div className="absolute inset-0 pointer-events-none opacity-10" style={{ backgroundImage: FILM_GRAIN }} />

      {/* Desktop: two equal transparent columns */}
      <div className="hidden lg:grid lg:grid-cols-2 min-h-svh w-full">
        {/* Left column: content placed directly on the background */}
        <div className="relative z-10 p-10 xl:p-14 flex flex-col justify-between">
          <div>
            <Link href="/" className="no-underline block">
              <h2 className="font-serif uppercase tracking-[0.28em] pl-[calc(0.28em)] text-cream text-[clamp(1.3rem,1.8vw,1.9rem)] leading-none">
                INFLUZWORLD
              </h2>
            </Link>
            <p className="mt-[8px] font-serif italic text-[17px] text-cream/85 leading-none">
              Where talent meets brands
            </p>
          </div>
          <div className="space-y-[14px]">
            {[
              { text: "48-hour managed edits", color: "#F2A33A", delay: 400 },
              { text: "Escrow-backed payouts", color: "#1F8A8A", delay: 500 },
              { text: "GST/TDS-compliant invoicing", color: "#C2417A", delay: 600 },
            ].map((item, i) => (
              <div
                key={item.text}
                className="flex items-center gap-3 shrink-0"
                style={{
                  animation: "slide-up 400ms ease-out forwards",
                  animationDelay: `${item.delay}ms`,
                  opacity: 0,
                }}
              >
                <span
                  className="auth-feature-dot w-[10px] h-[10px] rounded-full"
                  style={{ backgroundColor: item.color, color: item.color }}
                />
                <span className="text-[17px] text-cream leading-none">
                  {item.text}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right column: content-sized card aligned to the top */}
        <div className="relative z-10 flex flex-col items-center pt-[10vh] px-6 lg:px-12">
          <AuthCard
            mode={mode}
            role={role}
            setRole={setRole}
            setMode={setMode}
            subtitle={subtitle}
            exit={exit}
            enter={enter}
            loginFormData={loginFormData}
            setLoginFormData={setLoginFormData}
            loginError={loginError}
            loginIsLoading={loginIsLoading}
            handleLoginSubmit={handleLoginSubmit}
            handleDemoLogin={handleDemoLogin}
            demoLoading={demoLoading}
            signupFormData={signupFormData}
            setSignupFormData={setSignupFormData}
            signupError={signupError}
            signupIsLoading={signupIsLoading}
            handleSignupSubmit={handleSignupSubmit}
            reducedMotion={reducedMotion}
          />
        </div>
      </div>

      {/* Mobile & tablet: single column, wordmark + tagline centered at top */}
      <div className="lg:hidden min-h-svh flex flex-col">
        <div className="relative z-10 px-6 pt-10 pb-12 text-center">
          <Link href="/" className="no-underline inline-block">
            <h2 className="font-serif uppercase tracking-[0.28em] pl-[calc(0.28em)] text-cream text-[clamp(1.3rem,1.8vw,1.9rem)] leading-none">
              INFLUZWORLD
            </h2>
          </Link>
          <p className="mt-[8px] font-serif italic text-[17px] text-cream/85 leading-none">
            Where talent meets brands
          </p>
        </div>
        <div className="flex-1 px-6 pt-[6vh]">
          <AuthCard
            mode={mode}
            role={role}
            setRole={setRole}
            setMode={setMode}
            subtitle={subtitle}
            exit={exit}
            enter={enter}
            loginFormData={loginFormData}
            setLoginFormData={setLoginFormData}
            loginError={loginError}
            loginIsLoading={loginIsLoading}
            handleLoginSubmit={handleLoginSubmit}
            handleDemoLogin={handleDemoLogin}
            demoLoading={demoLoading}
            signupFormData={signupFormData}
            setSignupFormData={setSignupFormData}
            signupError={signupError}
            signupIsLoading={signupIsLoading}
            handleSignupSubmit={handleSignupSubmit}
            reducedMotion={reducedMotion}
          />
        </div>
      </div>
      <style>{`
        @keyframes slide-up {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}

type AuthCardProps = {
  mode: "login" | "signup";
  role: SignupRole;
  setRole: (r: SignupRole) => void;
  setMode: (m: "login" | "signup") => void;
  subtitle: string;
  exit: boolean;
  enter: boolean;
  loginFormData: { email: string; password: string };
  setLoginFormData: React.Dispatch<React.SetStateAction<{ email: string; password: string }>>;
  loginError: string;
  loginIsLoading: boolean;
  handleLoginSubmit: (e: React.FormEvent) => void;
  handleDemoLogin: (kind: "creator" | "freelancer") => void;
  demoLoading: "creator" | "freelancer" | null;
  signupFormData: {
    name: string;
    email: string;
    password: string;
    role: string;
    displayName: string;
  };
  setSignupFormData: React.Dispatch<
    React.SetStateAction<{
      name: string;
      email: string;
      password: string;
      role: string;
      displayName: string;
    }>
  >;
  signupError: string;
  signupIsLoading: boolean;
  handleSignupSubmit: (e: React.FormEvent) => void;
  reducedMotion: boolean;
};

function AuthCard({
  mode,
  role,
  setRole,
  setMode,
  subtitle,
  exit,
  enter,
  loginFormData,
  setLoginFormData,
  loginError,
  loginIsLoading,
  handleLoginSubmit,
  handleDemoLogin,
  demoLoading,
  signupFormData,
  setSignupFormData,
  signupError,
  signupIsLoading,
  handleSignupSubmit,
  reducedMotion,
}: AuthCardProps) {
  const loginTabRef = useRef<HTMLButtonElement>(null);
  const signupTabRef = useRef<HTMLButtonElement>(null);
  const roleGlow =
    role === "creator"
      ? "var(--glow-rose)"
      : role === "freelancer"
        ? "var(--glow-indigo)"
        : "var(--glow-saffron)";
  return (
    <div
      className="auth-glow-card max-w-[480px] w-full rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md p-8 md:p-10"
      style={{ "--role-glow": roleGlow } as React.CSSProperties}
      data-testid="auth-glow-card"
    >
      <div className="auth-form-aura" aria-hidden="true" />
      <motion.div
        layout={!reducedMotion}
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="space-y-6"
      >
        <div
          className={`auth-form-panel transition-all duration-250 ease-out ${
            exit ? "opacity-0 translate-y-2" : "opacity-100 translate-y-0"
          } ${enter ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"}`}
        >
          <h1 className="font-serif text-[clamp(1.6rem,2.3vw,2.25rem)] font-light italic tracking-wide text-cream leading-none">
            Welcome to{" "}
            <span className="bg-gradient-to-r from-[#F2A33A] to-[#C2417A] bg-clip-text text-transparent">
              Influzworld
            </span>
          </h1>
          <p className="mt-2 mb-7 text-[15px] font-sans text-cream/60">{subtitle}</p>

          {/* Tabs: segmented control */}
          <div
            role="tablist"
            aria-label="Account action"
            className="relative grid grid-cols-2 rounded-xl border border-white/10 bg-white/5 p-1 mb-7"
          >
            <button
              ref={loginTabRef}
              role="tab"
              aria-selected={mode === "login"}
              onClick={() => setMode("login")}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight") {
                  e.preventDefault();
                  setMode("signup");
                  signupTabRef.current?.focus();
                }
              }}
              className={`relative z-10 h-11 rounded-lg text-[15px] font-medium text-center transition-colors ${
                mode === "login" ? "text-[#0b0b0b]" : "text-cream/75"
              }`}
            >
              Log in
            </button>
            <button
              ref={signupTabRef}
              role="tab"
              aria-selected={mode === "signup"}
              onClick={() => setMode("signup")}
              onKeyDown={(e) => {
                if (e.key === "ArrowLeft") {
                  e.preventDefault();
                  setMode("login");
                  loginTabRef.current?.focus();
                }
              }}
              className={`relative z-10 h-11 rounded-lg text-[15px] font-medium text-center transition-colors ${
                mode === "signup" ? "text-[#0b0b0b]" : "text-cream/75"
              }`}
            >
              Create account
            </button>
            <div
              className={`absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-lg bg-[#F2A33A] transition-transform duration-250 ease-out ${
                mode === "login" ? "translate-x-0" : "translate-x-full"
              }`}
              aria-hidden="true"
            />
          </div>

          {mode === "login" ? (
            <LoginForm
              formData={loginFormData}
              setFormData={setLoginFormData}
              error={loginError}
              isLoading={loginIsLoading}
              onSubmit={handleLoginSubmit}
              onDemo={handleDemoLogin}
              demoLoading={demoLoading}
            />
          ) : (
            <SignupForm
              formData={signupFormData}
              setFormData={setSignupFormData}
              role={role}
              setRole={setRole}
              error={signupError}
              isLoading={signupIsLoading}
              onSubmit={handleSignupSubmit}
            />
          )}
        </div>

        {/* Integrated Back to home: divider + "or" + ghost pill */}
        <div className="relative mt-4">
          <div className="border-t border-white/12" />
          <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-white/5 px-1.5 text-[12px] font-sans text-cream/70">
            or
          </span>
        </div>
        <Link
          href="/"
          className="block w-full h-11 rounded-full border border-white/20 px-4 text-[15px] font-sans text-cream/90 transition-colors hover:bg-white/10 hover:border-white/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30 flex items-center justify-center gap-2"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:-translate-x-1"
          >
            <path d="M15 18l-6-6 6-6" />
          </svg>
          Back to home
        </Link>
      </motion.div>
    </div>
  );
}

type FormCommonProps = {
  formData: any;
  setFormData: any;
  error: string;
  isLoading: boolean;
  onSubmit: (e: React.FormEvent) => void;
};

function LoginForm({
  formData,
  setFormData,
  error,
  isLoading,
  onSubmit,
  onDemo,
  demoLoading,
}: FormCommonProps & {
  onDemo: (kind: "creator" | "freelancer") => void;
  demoLoading: "creator" | "freelancer" | null;
}) {
  return (
    <form onSubmit={onSubmit} className="space-y-[16px] text-left">
      <div className="space-y-[6px]">
        <label className="text-[13px] font-sans text-cream/70 leading-none">
          Email Address
        </label>
        <input
          type="email"
          className="w-full h-12 rounded-xl px-4 border border-white/14 bg-white/6 text-cream text-[16px] placeholder-cream/50 focus:outline-none focus:border-[#F2A33A] focus:ring-2 focus:ring-[#F2A33A]/40 transition-all duration-150"
          placeholder="you@example.com"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
        />
      </div>
      <div className="space-y-[6px]">
        <label className="text-[13px] font-sans text-cream/70 leading-none">
          Password
        </label>
        <input
          type="password"
          className="w-full h-12 rounded-xl px-4 border border-white/14 bg-white/6 text-cream text-[16px] placeholder-cream/50 focus:outline-none focus:border-[#F2A33A] focus:ring-2 focus:ring-[#F2A33A]/40 transition-all duration-150"
          placeholder="••••••••"
          value={formData.password}
          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
        />
      </div>
      {error && (
        <div className="p-3 rounded-lg bg-[#C2417A]/10 border border-[#C2417A]/20 text-[#ff9aa8] text-sm">
          {error}
        </div>
      )}
      <button
        type="submit"
        disabled={isLoading}
        className="w-full h-12 rounded-xl bg-gradient-to-r from-[#F2A33A] to-[#E08A3A] text-[#0b0b0b] text-[16px] font-semibold transition-all duration-150 hover:brightness-110 hover:-translate-y-1 active:translate-y-[2px] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {isLoading ? (
          <>
            <svg
              className="w-4 h-4 animate-spin"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              <path d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Signing in…
          </>
        ) : (
          "Sign in"
        )}
      </button>
      <div className="flex flex-col gap-2 pt-1">
        <button
          type="button"
          onClick={() => onDemo("creator")}
          disabled={isLoading || demoLoading !== null}
          className="w-full h-11 rounded-xl border border-white/14 bg-white/5 px-4 text-[14px] font-sans text-cream/75 transition-colors hover:bg-white/10 hover:border-white/30 hover:text-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {demoLoading === "creator" ? "Signing in…" : "Use demo account — Creator"}
        </button>
        <button
          type="button"
          onClick={() => onDemo("freelancer")}
          disabled={isLoading || demoLoading !== null}
          className="w-full h-11 rounded-xl border border-white/14 bg-white/5 px-4 text-[14px] font-sans text-cream/75 transition-colors hover:bg-white/10 hover:border-white/30 hover:text-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {demoLoading === "freelancer"
            ? "Signing in…"
            : "Use demo account — Freelancer"}
        </button>
      </div>
    </form>
  );
}

function SignupForm({
  formData,
  setFormData,
  role,
  setRole,
  error,
  isLoading,
  onSubmit,
}: FormCommonProps & {
  role: SignupRole;
  setRole: (r: SignupRole) => void;
}) {
  return (
    <form onSubmit={onSubmit} className="space-y-[16px] text-left">
      <div className="space-y-[6px]">
        <label className="text-[13px] font-sans text-cream/70 leading-none">
          Full Name
        </label>
        <input
          className="w-full h-12 rounded-xl px-4 border border-white/14 bg-white/6 text-cream text-[16px] placeholder-cream/50 focus:outline-none focus:border-[#F2A33A] focus:ring-2 focus:ring-[#F2A33A]/40 transition-all duration-150"
          placeholder="John Doe"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        />
      </div>
      <div className="space-y-[6px]">
        <label className="text-[13px] font-sans text-cream/70 leading-none">
          Email Address
        </label>
        <input
          type="email"
          className="w-full h-12 rounded-xl px-4 border border-white/14 bg-white/6 text-cream text-[16px] placeholder-cream/50 focus:outline-none focus:border-[#F2A33A] focus:ring-2 focus:ring-[#F2A33A]/40 transition-all duration-150"
          placeholder="you@example.com"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
        />
      </div>
      <div className="space-y-[6px]">
        <label className="text-[13px] font-sans text-cream/70 leading-none">
          Password
        </label>
        <input
          type="password"
          className="w-full h-12 rounded-xl px-4 border border-white/14 bg-white/6 text-cream text-[16px] placeholder-cream/50 focus:outline-none focus:border-[#F2A33A] focus:ring-2 focus:ring-[#F2A33A]/40 transition-all duration-150"
          placeholder="••••••••"
          value={formData.password}
          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
        />
      </div>
      <div className="space-y-[6px]">
        <label id="role-label" className="text-[13px] font-sans text-cream/70 leading-none">
          Role
        </label>
        <div
          role="radiogroup"
          aria-labelledby="role-label"
          className="grid grid-cols-3 gap-3"
        >
          {ROLE_OPTIONS.map((opt) => {
            const selected = role === opt.value;
            const inputId = `role-${opt.value}`;
            return (
              <div key={opt.value} className="relative">
                <input
                  id={inputId}
                  type="radio"
                  name="role"
                  value={opt.value}
                  checked={selected}
                  onChange={() => setRole(opt.value)}
                  className="sr-only peer"
                />
                <label
                  htmlFor={inputId}
                  aria-label={opt.label}
                  className="relative flex min-h-[84px] cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border p-3 text-[15px] transition-all peer-focus-visible:outline-none peer-focus-visible:ring-2 peer-focus-visible:ring-[#F2A33A]"
                  style={{
                    borderWidth: selected ? 2 : 1,
                    borderColor: selected ? opt.borderColor : "rgba(255,255,255,0.10)",
                    backgroundColor: selected ? opt.tintBg : "rgba(255,255,255,0.05)",
                    color: selected ? "#F6F3EE" : "rgba(246,243,238,0.60)",
                  }}
                >
                  <div
                    className="flex h-7 w-7 items-center justify-center rounded-full"
                    style={{
                      borderWidth: selected ? 0 : 1,
                      borderColor: opt.borderColor,
                      backgroundColor: selected ? opt.borderColor : opt.tintBg,
                      color: selected ? "#0b0b0b" : opt.borderColor,
                    }}
                  >
                    {ROLE_ICONS[opt.value]}
                  </div>
                  <span>{opt.label}</span>
                  {selected && (
                    <span
                      className="absolute right-2 top-2 flex h-3 w-3 items-center justify-center rounded-full bg-[#0b0b0b] text-[10px] text-cream"
                      aria-hidden="true"
                    >
                      ✓
                    </span>
                  )}
                </label>
              </div>
            );
          })}
        </div>
      </div>
      <div className="space-y-[6px]">
        <label className="text-[13px] font-sans text-cream/70 leading-none">
          Display Name (optional)
        </label>
        <input
          className="w-full h-12 rounded-xl px-4 border border-white/14 bg-white/6 text-cream text-[16px] placeholder-cream/50 focus:outline-none focus:border-[#F2A33A] focus:ring-2 focus:ring-[#F2A33A]/40 transition-all duration-150"
          placeholder="yourname"
          value={formData.displayName}
          onChange={(e) =>
            setFormData({ ...formData, displayName: e.target.value })
          }
        />
      </div>
      {error && (
        <div className="p-3 rounded-lg bg-[#C2417A]/10 border border-[#C2417A]/20 text-[#ff9aa8] text-sm">
          {error}
        </div>
      )}
      <button
        type="submit"
        disabled={isLoading}
        className="w-full h-12 rounded-xl bg-gradient-to-r from-[#F2A33A] to-[#E08A3A] text-[#0b0b0b] text-[16px] font-semibold transition-all duration-150 hover:brightness-110 hover:-translate-y-1 active:translate-y-[2px] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {isLoading ? (
          <>
            <svg
              className="w-4 h-4 animate-spin"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              <path d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Creating account…
          </>
        ) : (
          "Create account"
        )}
      </button>
    </form>
  );
}
