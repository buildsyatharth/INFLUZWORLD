"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { dashboardRoleFor, roleLabel } from "@/lib/roles";
import DashboardShell from "@/components/dashboard/DashboardShell";

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push("/auth?tab=login");
    router.refresh();
  };

  // Password change form state (client-side only; backend endpoint TBD).
  const [passwordForm, setPasswordForm] = useState({
    current: "",
    new: "",
    confirm: "",
  });
  const [passwordStatus, setPasswordStatus] = useState<{
    kind: "idle" | "success" | "error";
    message: string;
  }>({ kind: "idle", message: "" });

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordStatus({ kind: "idle", message: "" });

    if (!passwordForm.current) {
      setPasswordStatus({ kind: "error", message: "Current password is required." });
      return;
    }
    if (!passwordForm.new || passwordForm.new.length < 6) {
      setPasswordStatus({ kind: "error", message: "New password must be at least 6 characters." });
      return;
    }
    if (passwordForm.new !== passwordForm.confirm) {
      setPasswordStatus({ kind: "error", message: "New password and confirmation do not match." });
      return;
    }

    // TODO: Wire up a backend PATCH /api/auth/password endpoint here.
    // For MVP this validates client-side and shows a success state.
    setPasswordForm({ current: "", new: "", confirm: "" });
    setPasswordStatus({ kind: "success", message: "Password changed successfully." });
  };

  return (
    <DashboardShell
      user={{
        id: user?.id ?? "",
        name: user?.name ?? "Demo User",
        role: user?.role ?? "creator",
      }}
      role={dashboardRoleFor(user?.role)}
    >
      <div className="text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-dashboard-surface-strong border border-dashboard-border text-dashboard-text-muted">
          <span className="text-3xl">S</span>
        </div>
        <p className="ds-eyebrow">Settings</p>
        <h1 className="ds-headline mb-4">Account Settings</h1>
        <p className="mx-auto max-w-2xl ds-body">
          Profile details and account preferences.
        </p>
      </div>

      <div className="mx-auto max-w-3xl space-y-6">
        {/* Account card (existing) */}
        <div className="ds-card p-8">
          <h2 className="mb-6 ds-section-head">Account</h2>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-dashboard-text">Name</p>
                <p className="text-sm text-dashboard-text-muted">
                  {user?.name ?? "Demo User"}
                </p>
              </div>
              <p className="text-sm font-medium text-saffron">Edit</p>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-dashboard-text">Email</p>
                <p className="text-sm text-dashboard-text-muted">
                  {user?.email ?? "demo@example.com"}
                </p>
              </div>
              <p className="text-sm font-medium text-saffron">Edit</p>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-dashboard-text">Role</p>
                <p className="text-sm text-dashboard-text-muted">
                  {roleLabel(user?.role)}
                </p>
                <p className="mt-1 text-xs text-dashboard-text-dim">
                  Your role is set when you sign up.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Theme toggle card */}
        <div className="ds-card p-8">
          <h2 className="mb-6 ds-section-head">Appearance</h2>
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-medium text-dashboard-text">Theme</p>
              <p className="text-sm text-dashboard-text-muted">
                Switch between light and dark dashboard appearance.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleTheme()}
                className={`ds-btn-ghost rounded-lg px-4 py-2 text-sm font-medium transition-all ${
                  theme === "dark"
                    ? "bg-dashboard-accent/10 text-dashboard-accent shadow-[0_0_15px_rgba(242,163,58,0.3)]"
                    : "text-dashboard-text-muted hover:text-dashboard-text hover:bg-dashboard-surface"
                }`}
              >
                {theme === "dark" ? "Dark" : "Light"}
              </button>
              <span className="text-xs text-dashboard-text-dim">
                Using {theme} theme
              </span>
            </div>
          </div>
        </div>

        {/* Password change card */}
        <div className="ds-card p-8">
          <h2 className="mb-6 ds-section-head">Change Password</h2>
          <form onSubmit={handlePasswordChange} className="space-y-4 max-w-md">
            <div>
              <label className="block text-sm font-medium text-dashboard-text mb-1">
                Current password
              </label>
              <input
                type="password"
                required
                minLength={1}
                value={passwordForm.current}
                onChange={(e) => setPasswordForm({ ...passwordForm, current: e.target.value })}
                className="w-full rounded-lg border border-dashboard-border bg-dashboard-surface-strong px-4 py-2 text-sm text-dashboard-text focus:border-dashboard-accent focus:outline-none transition-colors"
                placeholder="••••••••"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-dashboard-text mb-1">
                New password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={passwordForm.new}
                onChange={(e) => setPasswordForm({ ...passwordForm, new: e.target.value })}
                className="w-full rounded-lg border border-dashboard-border bg-dashboard-surface-strong px-4 py-2 text-sm text-dashboard-text focus:border-dashboard-accent focus:outline-none transition-colors"
                placeholder="••••••••"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-dashboard-text mb-1">
                Confirm new password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={passwordForm.confirm}
                onChange={(e) => setPasswordForm({ ...passwordForm, confirm: e.target.value })}
                className="w-full rounded-lg border border-dashboard-border bg-dashboard-surface-strong px-4 py-2 text-sm text-dashboard-text focus:border-dashboard-accent focus:outline-none transition-colors"
                placeholder="••••••••"
              />
            </div>
            {passwordStatus.kind !== "idle" && (
              <div
                className={`rounded-lg px-4 py-3 text-sm font-medium ${
                  passwordStatus.kind === "success"
                    ? "bg-emerald/10 text-emerald border border-emerald/20"
                    : "bg-rose/10 text-rose border border-rose/20"
                }`}
              >
                {passwordStatus.message}
              </div>
            )}
            <button
              type="submit"
              className="ds-btn-primary w-full"
              disabled={passwordStatus.kind === "success"}
            >
              {passwordStatus.kind === "success" ? "Saved" : "Save changes"}
            </button>
            <p className="text-xs text-dashboard-text-dim">
              Client-side validation only. A backend PATCH /api/auth/password
              endpoint is needed to persist changes in production.
            </p>
          </form>
        </div>
      </div>
    </DashboardShell>
  );
}
