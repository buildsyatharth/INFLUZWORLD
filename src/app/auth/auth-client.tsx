"use client";

import { useState, useEffect, useRef, useSyncExternalStore } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Clock, ShieldCheck, Layers, Eye, EyeOff } from "lucide-react";
import { SmartImage } from "@/components/shared/SmartImage";
import { useAuth } from "@/context/AuthContext";
import ThemeToggle from "@/components/ui/ThemeToggle";

import "./auth-aesthetics.css";

const VALUE_PILLARS = [
  {
    title: "48-Hour Video Edit SLA",
    description: "Guaranteed turnaround strictly for managed video editors.",
    iconClass: "bg-[#2EF2C9] text-[#0E1117] border-[#0E1117]",
    Icon: Clock,
  },
  {
    title: "Protected Escrow",
    description: "Milestone-protected payouts for every deal.",
    iconClass: "bg-[#082567] text-[#F4F7FA] border-[#2D3748]",
    Icon: ShieldCheck,
  },
  {
    title: "All Freelance Categories",
    description: "Creators, freelancers & brands connecting directly.",
    iconClass: "bg-[#0E1117] text-[#2EF2C9] border-[#2EF2C9]",
    Icon: Layers,
  },
] as const;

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
    accentColor: "#2EF2C9",
    borderColor: "#2EF2C9",
    tintBg: "#2EF2C9",
    gradient:
      "radial-gradient(circle at 18% 78%, rgba(46,242,201,0.14) 0%, transparent 58%), radial-gradient(circle at 86% 14%, rgba(8,37,103,0.14) 0%, transparent 56%)",
  },
  freelancer: {
    label: "Freelancer",
    accentColor: "#2EF2C9",
    borderColor: "#2EF2C9",
    tintBg: "#2EF2C9",
    gradient:
      "radial-gradient(circle at 18% 78%, rgba(46,242,201,0.18) 0%, transparent 58%), radial-gradient(circle at 86% 14%, rgba(8,37,103,0.12) 0%, transparent 56%)",
  },
  brand: {
    label: "Brand",
    accentColor: "#082567",
    borderColor: "#082567",
    tintBg: "#082567",
    gradient:
      "radial-gradient(circle at 18% 78%, rgba(8,37,103,0.18) 0%, transparent 58%), radial-gradient(circle at 86% 14%, rgba(46,242,201,0.12) 0%, transparent 56%)",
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
      className="auth-cinematic relative min-h-svh overflow-x-clip bg-[var(--iw-bg)] text-[var(--iw-text)]"
    >
      {/* Background layers (shared across both halves — no vertical seam) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <div
          className="absolute inset-0 pointer-events-none opacity-80"
          style={{
            background:
              "radial-gradient(circle at 16% 18%, rgba(8,37,103,0.14), transparent 38%), radial-gradient(circle at 82% 84%, rgba(46,242,201,0.10), transparent 40%)",
          }}
        />
        {SIGNUP_ROLES.map((accentRole) => (
          <motion.div
            key={accentRole}
            data-testid={`auth-role-accent-${accentRole}`}
            className="absolute inset-0 pointer-events-none"
            style={{ background: ROLE_THEMES[accentRole].gradient }}
            initial={false}
            animate={{ opacity: mode === "signup" && role === accentRole ? 1 : 0 }}
            transition={
              reducedMotion
                ? { duration: 0 }
                : { duration: 0.6, ease: "easeInOut" }
            }
          />
        ))}
        <div className="absolute inset-0 pointer-events-none opacity-[0.03]" style={{ backgroundImage: FILM_GRAIN }} />
        <div className="sr-only">
          <SmartImage src="/images/hero-mountains.jpg" className="object-cover w-full h-full" />
        </div>
      </div>

      {/* Desktop: two equal transparent columns */}
      <div className="hidden lg:grid lg:grid-cols-2 min-h-svh w-full">
        {/* Left column: content placed directly on the background */}
        <div className="relative z-10 p-10 xl:p-14 flex flex-col justify-between gap-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <Link href="/" className="group inline-flex items-center gap-3 no-underline">
                <Image
                  src="/logo.png"
                  alt="InfluZWorld logo"
                  width={40}
                  height={40}
                  priority
                  className="h-10 w-10 rounded-xl border border-[var(--iw-border)] bg-black p-1 object-contain transition-transform duration-200 group-hover:scale-105"
                />
                <h2 className="text-2xl font-bold tracking-[-0.03em] text-[var(--iw-text)] leading-none">
                  INFLUZWORLD
                </h2>
              </Link>
              <p className="mt-3 font-serif italic text-[19px] text-[var(--iw-muted)] leading-none">
                Creators × Freelancers × Brands
              </p>
            </div>
            <ThemeToggle />
          </div>
          <div
            className="my-auto max-w-[440px] space-y-4"
            data-testid="auth-value-pillars"
          >
            {VALUE_PILLARS.map(({ title, description, iconClass, Icon }, idx) => (
              <motion.div
                key={title}
                initial={reducedMotion ? false : { opacity: 1, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={
                  reducedMotion
                    ? { duration: 0 }
                    : {
                        duration: 0.45,
                        delay: 0.1 + idx * 0.07,
                        ease: [0.22, 1, 0.36, 1],
                      }
                }
                className="group flex items-start gap-4 rounded-[22px] border-2 border-[var(--iw-border)] bg-[var(--iw-surface)] px-5 py-4 shadow-[4px_4px_0px_var(--iw-shadow-neutral)] transition-all hover:-translate-y-0.5 hover:border-[#2EF2C9] hover:shadow-[4px_4px_0px_#082567]"
              >
                <div
                  className={`mt-0.5 flex h-11 w-11 shrink-0 -rotate-6 items-center justify-center rounded-xl border-2 shadow-[3px_3px_0px_#082567] transition-transform duration-200 group-hover:rotate-0 ${iconClass}`}
                >
                  <Icon
                    className="h-5 w-5"
                    strokeWidth={2.2}
                    aria-hidden="true"
                  />
                </div>
                <div className="min-w-0">
                  <h3 className="text-[16px] font-bold leading-tight text-[var(--iw-text)]">
                    {title}
                  </h3>
                  <p className="mt-1 text-[13.5px] leading-snug text-[var(--iw-muted)]">
                    {description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
          <div className="space-y-[12px]">
            {[
              { text: "48-hour managed edits", color: "#2EF2C9", delay: 200 },
              { text: "Escrow-backed payouts", color: "#082567", delay: 280 },
              { text: "GST/TDS-compliant invoicing", color: "#2EF2C9", delay: 360 },
            ].map((item) => (
              <div
                key={item.text}
                className="flex items-center gap-3 shrink-0"
              >
                <span
                  className="auth-feature-dot w-3 h-3 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-[15px] font-semibold text-[var(--iw-text)] leading-none">
                  {item.text}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right column: content-sized card aligned with comfortable top/bottom clearance */}
        <div className="relative z-10 flex flex-col items-center justify-center py-10 lg:py-12 px-6 lg:px-12">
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
        <div className="relative z-10 px-6 pt-8 pb-6 text-center">
          <div className="inline-flex items-center gap-3">
            <Link href="/" className="group no-underline inline-flex items-center gap-2.5">
              <Image
                src="/logo.png"
                alt="InfluZWorld logo"
                width={36}
                height={36}
                priority
                className="h-9 w-9 rounded-xl border border-[var(--iw-border)] bg-black p-1 object-contain"
              />
              <h2 className="text-xl font-bold tracking-[-0.03em] text-[var(--iw-text)] leading-none">
                INFLUZWORLD
              </h2>
            </Link>
            <ThemeToggle />
          </div>
          <p className="mt-2 font-serif italic text-[17px] text-[var(--iw-muted)] leading-none">
            Creators × Freelancers × Brands
          </p>
        </div>
        <div className="relative z-10 flex-1 flex justify-center px-6 pt-4 pb-12">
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
      className="auth-glow-card max-w-[480px] w-full rounded-[28px] border-2 border-[var(--iw-border)] bg-[var(--iw-surface)] p-8 md:p-10"
      style={{ "--role-glow": roleGlow } as React.CSSProperties}
      data-testid="auth-glow-card"
    >
      <div className="auth-form-aura" aria-hidden="true" />
      <motion.div
        layout={!reducedMotion}
        initial={{ opacity: 1, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="space-y-6"
      >
        <div
          className={`auth-form-panel transition-all duration-200 ease-out ${
            exit ? "opacity-0 translate-y-2" : "opacity-100 translate-y-0"
          }`}
        >
          <h1 className="text-[clamp(1.7rem,2.4vw,2.2rem)] font-bold tracking-[-0.03em] text-[var(--iw-text)] leading-tight">
            Welcome to{" "}
            <span className="font-serif font-medium italic text-[var(--iw-accent-text)]">
              InfluZWorld
            </span>
          </h1>
          <p className="mt-2 mb-7 text-[15px] font-sans text-[var(--iw-muted)]">{subtitle}</p>

          {/* Tabs: segmented control */}
          <div
            role="tablist"
            aria-label="Account action"
            className="relative grid grid-cols-2 rounded-full border-2 border-[var(--iw-border)] bg-[var(--iw-surface-alt)] p-1 mb-7"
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
              className={`relative z-10 h-10 rounded-full text-[14px] font-bold text-center transition-colors ${
                mode === "login" ? "text-[#F4F7FA]" : "text-[#9CA3AF]"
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
              className={`relative z-10 h-10 rounded-full text-[14px] font-bold text-center transition-colors ${
                mode === "signup" ? "text-[#F4F7FA]" : "text-[#9CA3AF]"
              }`}
            >
              Create account
            </button>
            <div
              className={`absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-[#082567] transition-transform duration-200 ease-out ${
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
          <div className="border-t-2 border-dashed border-[var(--iw-dashed)]" />
          <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-[var(--iw-surface)] px-2 text-[12px] font-semibold font-sans text-[var(--iw-muted)]">
            or
          </span>
        </div>
        <Link
          href="/"
          className="w-full h-11 rounded-full border-2 border-[var(--iw-border)] bg-[var(--iw-surface-alt)] px-4 text-[14px] font-bold text-[var(--iw-text)] shadow-[3px_3px_0px_var(--iw-shadow-neutral)] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:border-[#2EF2C9] hover:text-[var(--iw-accent-text)] hover:shadow-[4px_4px_0px_#082567] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2EF2C9] flex items-center justify-center gap-2"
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
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form onSubmit={onSubmit} className="space-y-[16px] text-left">
      <div className="space-y-[6px]">
        <label className="text-[13px] font-semibold font-sans text-[#0F172A] dark:text-[#F4F7FA] leading-none">
          Email Address
        </label>
        <input
          type="email"
          className="w-full h-12 rounded-xl px-4 border border-[#CBD5E1] bg-white text-[#0F172A] text-[15px] placeholder:text-slate-400 focus:outline-none focus:border-[#082567] focus:ring-2 focus:ring-[#082567]/15 dark:border-[#2C303A] dark:bg-[#1A1D24] dark:text-white dark:placeholder:text-slate-400 dark:focus:border-[#082567] dark:focus:ring-2 dark:focus:ring-[#082567]/30 transition-all duration-150"
          placeholder="you@example.com"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
        />
      </div>
      <div className="space-y-[6px]">
        <label className="text-[13px] font-semibold font-sans text-[#0F172A] dark:text-[#F4F7FA] leading-none">
          Password
        </label>
        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            className="w-full h-12 rounded-xl pl-4 pr-11 border border-[#CBD5E1] bg-white text-[#0F172A] text-[15px] placeholder:text-slate-400 focus:outline-none focus:border-[#082567] focus:ring-2 focus:ring-[#082567]/15 dark:border-[#2C303A] dark:bg-[#1A1D24] dark:text-white dark:placeholder:text-slate-400 dark:focus:border-[#082567] dark:focus:ring-2 dark:focus:ring-[#082567]/30 transition-all duration-150"
            placeholder="••••••••"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label="Toggle password visibility"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-[#082567] dark:text-slate-400 dark:hover:text-white transition-colors"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
      {error && (
        <div className="p-3 rounded-xl bg-[#0E1117] border-2 border-rose-500 text-rose-300 text-sm font-medium">
          {error}
        </div>
      )}
      <button
        type="submit"
        disabled={isLoading}
        className="w-full h-12 rounded-full border-2 border-[#2EF2C9] bg-[#082567] text-[#F4F7FA] text-[15px] font-bold shadow-[4px_4px_0px_#2EF2C9] transition-all duration-150 hover:bg-[#0D348C] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_#2EF2C9] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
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
          className="w-full h-11 rounded-full border-2 border-[#2EF2C9] bg-[#0E1117] px-4 text-[13.5px] font-bold text-[#2EF2C9] transition-colors hover:bg-[#2EF2C9] hover:text-[#0E1117] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2EF2C9] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {demoLoading === "creator" ? "Signing in…" : "Use demo account — Creator"}
        </button>
        <button
          type="button"
          onClick={() => onDemo("freelancer")}
          disabled={isLoading || demoLoading !== null}
          className="w-full h-11 rounded-full border-2 border-[#0E1117] bg-[#2EF2C9] px-4 text-[13.5px] font-bold text-[#0E1117] transition-all hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#082567] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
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
  const [showPassword, setShowPassword] = useState(false);
  const [agreedTerms, setAgreedTerms] = useState(false);

  const handleFormSubmit = (e: React.FormEvent) => {
    if (!agreedTerms) {
      e.preventDefault();
      return;
    }
    onSubmit(e);
  };

  return (
    <form onSubmit={handleFormSubmit} className="space-y-[16px] text-left">
      <div className="space-y-[6px]">
        <label className="text-[13px] font-semibold font-sans text-[#0F172A] dark:text-[#F4F7FA] leading-none">
          Full Name
        </label>
        <input
          className="w-full h-12 rounded-xl px-4 border border-[#CBD5E1] bg-white text-[#0F172A] text-[15px] placeholder:text-slate-400 focus:outline-none focus:border-[#082567] focus:ring-2 focus:ring-[#082567]/15 dark:border-[#2C303A] dark:bg-[#1A1D24] dark:text-white dark:placeholder:text-slate-400 dark:focus:border-[#082567] dark:focus:ring-2 dark:focus:ring-[#082567]/30 transition-all duration-150"
          placeholder="Rohan Verma"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        />
      </div>
      <div className="space-y-[6px]">
        <label className="text-[13px] font-semibold font-sans text-[#0F172A] dark:text-[#F4F7FA] leading-none">
          Email Address
        </label>
        <input
          type="email"
          className="w-full h-12 rounded-xl px-4 border border-[#CBD5E1] bg-white text-[#0F172A] text-[15px] placeholder:text-slate-400 focus:outline-none focus:border-[#082567] focus:ring-2 focus:ring-[#082567]/15 dark:border-[#2C303A] dark:bg-[#1A1D24] dark:text-white dark:placeholder:text-slate-400 dark:focus:border-[#082567] dark:focus:ring-2 dark:focus:ring-[#082567]/30 transition-all duration-150"
          placeholder="you@example.com"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
        />
      </div>
      <div className="space-y-[6px]">
        <label className="text-[13px] font-semibold font-sans text-[#0F172A] dark:text-[#F4F7FA] leading-none">
          Password
        </label>
        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            className="w-full h-12 rounded-xl pl-4 pr-11 border border-[#CBD5E1] bg-white text-[#0F172A] text-[15px] placeholder:text-slate-400 focus:outline-none focus:border-[#082567] focus:ring-2 focus:ring-[#082567]/15 dark:border-[#2C303A] dark:bg-[#1A1D24] dark:text-white dark:placeholder:text-slate-400 dark:focus:border-[#082567] dark:focus:ring-2 dark:focus:ring-[#082567]/30 transition-all duration-150"
            placeholder="••••••••"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label="Toggle password visibility"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-[#082567] dark:text-slate-400 dark:hover:text-white transition-colors"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
      <div className="space-y-[6px]">
        <label id="role-label" className="text-[13px] font-semibold font-sans text-[#0F172A] dark:text-[#F4F7FA] leading-none">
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
            const isBrand = opt.value === "brand";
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
                  className="relative flex min-h-[84px] cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 p-3 text-[13.5px] font-bold transition-all peer-focus-visible:outline-none peer-focus-visible:ring-2 peer-focus-visible:ring-[#2EF2C9]"
                  style={{
                    backgroundColor: selected ? opt.tintBg : "#0E1117",
                    borderColor: selected ? (isBrand ? "#2EF2C9" : "#0E1117") : "#2D3748",
                    color: selected ? (isBrand ? "#F4F7FA" : "#0E1117") : "#F4F7FA",
                    boxShadow: selected
                      ? isBrand
                        ? "3px 3px 0px #2EF2C9"
                        : "3px 3px 0px #082567"
                      : "none",
                  }}
                >
                  <div
                    className="flex h-7 w-7 items-center justify-center rounded-full border-2"
                    style={{
                      backgroundColor: selected ? "#0E1117" : "#161B22",
                      borderColor: selected ? (isBrand ? "#2EF2C9" : "#0E1117") : "#2D3748",
                      color: selected ? "#2EF2C9" : "#9CA3AF",
                    }}
                  >
                    {ROLE_ICONS[opt.value]}
                  </div>
                  <span>{opt.label}</span>
                  {selected && (
                    <span
                      className="absolute right-2 top-2 flex h-4 w-4 items-center justify-center rounded-full bg-[#0E1117] text-[10px] text-[#2EF2C9]"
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
        <label className="text-[13px] font-semibold font-sans text-[#0F172A] dark:text-[#F4F7FA] leading-none">
          Display Name (optional)
        </label>
        <input
          className="w-full h-12 rounded-xl px-4 border border-[#CBD5E1] bg-white text-[#0F172A] text-[15px] placeholder:text-slate-400 focus:outline-none focus:border-[#082567] focus:ring-2 focus:ring-[#082567]/15 dark:border-[#2C303A] dark:bg-[#1A1D24] dark:text-white dark:placeholder:text-slate-400 dark:focus:border-[#082567] dark:focus:ring-2 dark:focus:ring-[#082567]/30 transition-all duration-150"
          placeholder="yourname"
          value={formData.displayName}
          onChange={(e) =>
            setFormData({ ...formData, displayName: e.target.value })
          }
        />
      </div>
      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-300 text-rose-700 dark:bg-[#1A1D24] dark:border-rose-500 dark:text-rose-300 text-sm font-medium">
          {error}
        </div>
      )}
      <label className="flex items-start gap-2.5 text-[13px] leading-snug text-slate-600 dark:text-slate-300 cursor-pointer select-none">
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
        className="w-full h-12 rounded-full border-2 border-[#2EF2C9] bg-[#082567] text-[#F4F7FA] text-[15px] font-bold shadow-[4px_4px_0px_#2EF2C9] transition-all duration-150 hover:bg-[#0D348C] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_#2EF2C9] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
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
