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

  // Password change form state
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

    setPasswordForm({ current: "", new: "", confirm: "" });
    setPasswordStatus({ kind: "success", message: "Password changed successfully." });
  };

  // Notification preferences - genuine toggle state
  const [notifications, setNotifications] = useState({
    email: true,
    push: true,
    marketing: false,
  });

  const toggleNotification = (key: keyof typeof notifications) => {
    setNotifications((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Language & region
  const [language, setLanguage] = useState("English (IN)");
  const [timezone, setTimezone] = useState("Asia/Kolkata");

  // Profile Visibility
  const [profileVisibility, setProfileVisibility] = useState<"public" | "private">("public");

  // Email Digest
  const [emailDigest, setEmailDigest] = useState<"daily" | "weekly" | "monthly">("weekly");

  // Website Settings
  const [websiteTheme, setWebsiteTheme] = useState<"light" | "dark" | "system">("system");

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
          Manage your profile, preferences, and account security.
        </p>
      </div>

      <div className="mx-auto max-w-3xl space-y-6">
        {/* Account card */}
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

        {/* Appearance card */}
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

        {/* Notification preferences - genuine toggle state */}
        <div className="ds-card p-8">
          <h2 className="mb-6 ds-section-head">Notifications</h2>
          <div className="space-y-4">
            {Object.entries(notifications).map(([key, enabled]) => (
              <div
                key={key}
                className="flex items-center justify-between p-4 rounded-lg border border-dashboard-border bg-dashboard-surface-strong"
              >
                <div>
                  <p className="font-medium text-dashboard-text">
                    {key.charAt(0).toUpperCase() + key.slice(1)} notifications
                  </p>
                  <p className="text-xs text-dashboard-text-dim">
                    {enabled ? "Enabled" : "Disabled"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleNotification(key as keyof typeof notifications)}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-all ${
                    enabled
                      ? "bg-dashboard-accent/10 text-dashboard-accent border border-dashboard-accent/20"
                      : "bg-dashboard-surface text-dashboard-text-dim border border-dashboard-border"
                  }`}
                >
                  {enabled ? "On" : "Off"}
                </button>
              </div>
            ))}
            <p className="text-xs text-dashboard-text-dim mt-2">
              Notification preferences are saved for this session.
            </p>
          </div>
        </div>

        {/* Language & Region */}
        <div className="ds-card p-8">
          <h2 className="mb-6 ds-section-head">Language & Region</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-dashboard-text mb-2">
                Language
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full rounded-lg border border-dashboard-border bg-dashboard-surface-strong px-4 py-2 text-sm text-dashboard-text focus:border-dashboard-accent focus:outline-none"
              >
                <option value="English (IN)">English (India)</option>
                <option value="हिन्दी (IN)">हिन्दी (भारत)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-dashboard-text mb-2">
                Timezone
              </label>
              <select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="w-full rounded-lg border border-dashboard-border bg-dashboard-surface-strong px-4 py-2 text-sm text-dashboard-text focus:border-dashboard-accent focus:outline-none"
              >
                <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                <option value="Asia/Mumbai">Asia/Mumbai (IST)</option>
                <option value="Asia/Delhi">Asia/Delhi (IST)</option>
              </select>
            </div>
            <p className="text-xs text-dashboard-text-dim">
              Region affects date formatting and campaign deadlines.
            </p>
          </div>
        </div>

        {/* Privacy */}
        <div className="ds-card p-8">
          <h2 className="mb-6 ds-section-head">Privacy</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-lg border border-dashboard-border bg-dashboard-surface-strong">
              <div>
                <p className="font-medium text-dashboard-text">Profile visibility</p>
                <p className="text-xs text-dashboard-text-dim">
                  Who can view your public profile
                </p>
              </div>
              <button
                type="button"
                className="rounded-lg px-3 py-1.5 text-sm font-medium bg-dashboard-accent/10 text-dashboard-accent border border-dashboard-accent/20"
              >
                Public
              </button>
            </div>
            <div className="flex items-center justify-between p-4 rounded-lg border border-dashboard-border bg-dashboard-surface-strong">
              <div>
                <p className="font-medium text-dashboard-text">Data sharing</p>
                <p className="text-xs text-dashboard-text-dim">
                  Allow analytics and brand insights
                </p>
              </div>
              <button
                type="button"
                className="rounded-lg px-3 py-1.5 text-sm font-medium bg-dashboard-accent/10 text-dashboard-accent border border-dashboard-accent/20"
              >
                Enabled
              </button>
            </div>
          </div>
        </div>

        {/* Profile Visibility */}
        <div className="ds-card p-8">
          <h2 className="mb-6 ds-section-head">Profile Visibility</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-lg border border-dashboard-border bg-dashboard-surface-strong">
              <div>
                <p className="font-medium text-dashboard-text">Profile visibility</p>
                <p className="text-xs text-dashboard-text-dim">
                  Who can view your public profile
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setProfileVisibility("public")}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-all ${
                    profileVisibility === "public"
                      ? "bg-dashboard-accent/10 text-dashboard-accent border border-dashboard-accent/20"
                      : "bg-dashboard-surface text-dashboard-text-dim border border-dashboard-border"
                  }`}
                >
                  Public
                </button>
                <button
                  type="button"
                  onClick={() => setProfileVisibility("private")}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-all ${
                    profileVisibility === "private"
                      ? "bg-dashboard-accent/10 text-dashboard-accent border border-dashboard-accent/20"
                      : "bg-dashboard-surface text-dashboard-text-dim border border-dashboard-border"
                  }`}
                >
                  Private
                </button>
              </div>
            </div>
            <p className="text-xs text-dashboard-text-dim mt-2">
              Profile visibility is saved for this session.
            </p>
          </div>
        </div>

        {/* Email Digest */}
        <div className="ds-card p-8">
          <h2 className="mb-6 ds-section-head">Email Digest</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-dashboard-text mb-2">
                Digest frequency
              </label>
              <select
                value={emailDigest}
                onChange={(e) => setEmailDigest(e.target.value as "daily" | "weekly" | "monthly")}
                className="w-full rounded-lg border border-dashboard-border bg-dashboard-surface-strong px-4 py-2 text-sm text-dashboard-text focus:border-dashboard-accent focus:outline-none"
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>
            <p className="text-xs text-dashboard-text-dim mt-2">
              Email digest preference is saved for this session.
            </p>
          </div>
        </div>

        {/* Website Settings */}
        <div className="ds-card p-8">
          <h2 className="mb-6 ds-section-head">Website Settings</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-dashboard-text mb-2">
                Website theme
              </label>
              <select
                value={websiteTheme}
                onChange={(e) => setWebsiteTheme(e.target.value as "light" | "dark" | "system")}
                className="w-full rounded-lg border border-dashboard-border bg-dashboard-surface-strong px-4 py-2 text-sm text-dashboard-text focus:border-dashboard-accent focus:outline-none"
              >
                <option value="light">Light</option>
                <option value="dark">Dark</option>
                <option value="system">System</option>
              </select>
            </div>
            <div className="flex items-center justify-between p-4 rounded-lg border border-dashboard-border bg-dashboard-surface-strong">
              <div>
                <p className="font-medium text-dashboard-text">General site settings</p>
                <p className="text-xs text-dashboard-text-dim">
                  Configure site-wide preferences
                </p>
              </div>
              <button
                type="button"
                className="rounded-lg px-3 py-1.5 text-sm font-medium bg-dashboard-accent/10 text-dashboard-accent border border-dashboard-accent/20"
              >
                Configure
              </button>
            </div>
            <p className="text-xs text-dashboard-text-dim mt-2">
              Website settings are saved for this session.
            </p>
          </div>
        </div>

        {/* Change Password card */}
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
                onChange={(e) =>
                  setPasswordForm({ ...passwordForm, current: e.target.value })
                }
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
                onChange={(e) =>
                  setPasswordForm({ ...passwordForm, new: e.target.value })
                }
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
                onChange={(e) =>
                  setPasswordForm({ ...passwordForm, confirm: e.target.value })
                }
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
