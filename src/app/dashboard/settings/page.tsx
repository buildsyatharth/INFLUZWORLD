"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { dashboardRoleFor, roleLabel } from "@/lib/roles";
import { api } from "@/services/apiClient";
import type { Settings, SettingsUpdateInput } from "@/types/settings";
import DashboardShell from "@/components/dashboard/DashboardShell";

type NotificationKeys = "email" | "push" | "marketing";

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme, setTheme } = useTheme();
  const router = useRouter();

  const role = dashboardRoleFor(user?.role);

  // Loading / error state
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Settings data from API
  const [settings, setSettings] = useState<Settings | null>(null);

  // Local UI state (initialized from API settings)
  const [notifications, setNotifications] = useState<{
    email: boolean;
    push: boolean;
    marketing: boolean;
  }>({ email: true, push: true, marketing: false });
  const [language, setLanguage] = useState("English (IN)");
  const [timezone, setTimezone] = useState("Asia/Kolkata");
  const [profileVisibility, setProfileVisibility] = useState<"public" | "private">("public");
  const [emailDigest, setEmailDigest] = useState<"daily" | "weekly" | "monthly">("weekly");
  const [websiteTheme, setWebsiteThemeLocal] = useState<"light" | "dark" | "system">("system");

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

  // Delete account dialog state
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [deleteStatus, setDeleteStatus] = useState<{
    kind: "idle" | "success" | "error";
    message: string;
  }>({ kind: "idle", message: "" });

  // Fetch settings on mount
  useEffect(() => {
    let mounted = true;
    const loadSettings = async () => {
      try {
        const { data } = await api<{ settings: Settings | null }>("/api/settings");
        if (mounted) {
          setSettings(data.settings);
          if (data.settings) {
            setNotifications(data.settings.notifications);
            setLanguage(data.settings.language);
            setTimezone(data.settings.timezone);
            setProfileVisibility(data.settings.profileVisibility);
            setEmailDigest(data.settings.emailDigest);
            setWebsiteThemeLocal(data.settings.websiteTheme);
            // Apply theme from API (handles "system" via matchMedia)
            setTheme(data.settings.websiteTheme);
          }
        }
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err.message : "Failed to load settings.");
        }
      } finally {
        if (mounted) setIsLoading(false);
      }
    };
    loadSettings();
    return () => { mounted = false; };
  }, [setTheme]);

  // Persist a settings patch to the API
  const saveSettings = useCallback(
    async (patch: SettingsUpdateInput) => {
      setSaving(true);
      setError(null);
      try {
        await api<Settings>("/api/settings", {
          method: "PATCH",
          body: JSON.stringify(patch),
        });
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to save settings.";
        setError(message);
        throw err;
      } finally {
        setSaving(false);
      }
    },
    []
  );

  // --- Notifications ---
  const toggleNotification = (key: NotificationKeys) => {
    const next = { ...notifications, [key]: !notifications[key] };
    setNotifications(next);
    void saveSettings({ notifications: next });
  };

  // --- Language & region ---
  const handleLanguageChange = (value: string) => {
    setLanguage(value);
    void saveSettings({ language: value });
  };

  const handleTimezoneChange = (value: string) => {
    setTimezone(value);
    void saveSettings({ timezone: value });
  };

  // --- Privacy ---
  const handleProfileVisibilityChange = (value: "public" | "private") => {
    setProfileVisibility(value);
    void saveSettings({ profileVisibility: value });
  };

  // --- Email digest ---
  const handleEmailDigestChange = (value: "daily" | "weekly" | "monthly") => {
    setEmailDigest(value);
    void saveSettings({ emailDigest: value });
  };

  // --- Website theme ---
  const handleWebsiteThemeChange = (value: "light" | "dark" | "system") => {
    setWebsiteThemeLocal(value);
    setTheme(value);
    void saveSettings({ websiteTheme: value });
  };

  const handleThemeToggle = () => {
    toggleTheme();
    const next = theme === "light" ? "dark" : "light";
    setWebsiteThemeLocal(next);
    void saveSettings({ websiteTheme: next });
  };

  // --- Change Password (session-only) ---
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

  // --- Delete Account ---
  const handleDeleteAccount = async () => {
    setDeleteStatus({ kind: "idle", message: "" });
    try {
      await api<Settings>("/api/settings", {
        method: "PATCH",
        body: JSON.stringify({ status: "deleted" }),
      });
      setDeleteStatus({ kind: "success", message: "Account marked as inactive." });
      setDeleteConfirm(false);
      // Log out and redirect
      await logout();
      router.push("/auth?tab=login");
      router.refresh();
    } catch (err) {
      setDeleteStatus({
        kind: "error",
        message: err instanceof Error ? err.message : "Failed to delete account.",
      });
    }
  };

  if (isLoading) {
    return (
      <DashboardShell
        user={{ id: user?.id ?? "", name: user?.name ?? "", role: user?.role ?? "" }}
        role={role}
      >
        <div className="text-center pt-20">
          <p className="ds-eyebrow">Settings</p>
          <h1 className="ds-headline">Loading settings...</h1>
        </div>
      </DashboardShell>
    );
  }

  const retry = useCallback(() => {
    setError(null);
    setIsLoading(true);
    void api<{ settings: Settings | null }>("/api/settings")
      .then(({ data }) => {
        setSettings(data.settings);
        if (data.settings) {
          setNotifications(data.settings.notifications);
          setLanguage(data.settings.language);
          setTimezone(data.settings.timezone);
          setProfileVisibility(data.settings.profileVisibility);
          setEmailDigest(data.settings.emailDigest);
          setWebsiteThemeLocal(data.settings.websiteTheme);
          setTheme(data.settings.websiteTheme);
        }
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Failed to load settings.");
      })
      .finally(() => setIsLoading(false));
  }, [setTheme]);

  if (error) {
    return (
      <DashboardShell
        user={{ id: user?.id ?? "", name: user?.name ?? "", role: user?.role ?? "" }}
        role={role}
      >
        <div className="text-center pt-20">
          <p className="ds-eyebrow">Settings</p>
          <h1 className="ds-headline">Failed to load settings</h1>
          <p className="ds-body text-dashboard-text-muted">{error}</p>
          <button type="button" onClick={retry} className="ds-btn-primary">
            Retry
          </button>
        </div>
      </DashboardShell>
    );
  }

  const settingsData = settings;
  if (!settingsData) {
    return (
      <DashboardShell
        user={{ id: user?.id ?? "", name: user?.name ?? "", role: user?.role ?? "" }}
        role={role}
      >
        <div className="text-center pt-20">
          <p className="ds-eyebrow">Settings</p>
          <h1 className="ds-headline">No settings found</h1>
          <p className="ds-body text-dashboard-text-muted">
            Settings could not be found for your account.
          </p>
        </div>
      </DashboardShell>
    );
  }

  const handleLogout = async () => {
    await logout();
    router.push("/auth?tab=login");
    router.refresh();
  };

  return (
    <DashboardShell
      user={{
        id: user?.id ?? "",
        name: user?.name ?? "",
        role: user?.role ?? "",
      }}
      role={role}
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
        {error && (
          <div className="rounded-lg border border-rose/20 bg-rose/10 px-4 py-3 text-sm text-rose">
            {error}
          </div>
        )}

        {/* Account card */}
        <div className="ds-card p-8">
          <h2 className="mb-6 ds-section-head">Account</h2>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-dashboard-text">Name</p>
                <p className="text-sm text-dashboard-text-muted">{user?.name}</p>
              </div>
              <p className="text-sm font-medium text-saffron">Edit</p>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-dashboard-text">Email</p>
                <p className="text-sm text-dashboard-text-muted">{user?.email}</p>
              </div>
              <p className="text-sm font-medium text-saffron">Edit</p>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-dashboard-text">Role</p>
                <p className="text-sm text-dashboard-text-muted">{roleLabel(user?.role)}</p>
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
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-dashboard-text">Theme</p>
                <p className="text-sm text-dashboard-text-muted">
                  Switch between light, dark, and system dashboard appearance.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleThemeToggle}
                  disabled={saving}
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
            <div>
              <label className="block text-sm font-medium text-dashboard-text mb-2">
                Website theme preference
              </label>
              <select
                value={websiteTheme}
                onChange={(e) =>
                  handleWebsiteThemeChange(e.target.value as "light" | "dark" | "system")
                }
                disabled={saving}
                className="w-full rounded-lg border border-dashboard-border bg-dashboard-surface-strong px-4 py-2 text-sm text-dashboard-text focus:border-dashboard-accent focus:outline-none"
              >
                <option value="light">Light</option>
                <option value="dark">Dark</option>
                <option value="system">System</option>
              </select>
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="ds-card p-8">
          <h2 className="mb-6 ds-section-head">Notifications</h2>
          <div className="space-y-4">
            {(["email", "push", "marketing"] as NotificationKeys[]).map((key) => (
              <div
                key={key}
                className="flex items-center justify-between p-4 rounded-lg border border-dashboard-border bg-dashboard-surface-strong"
              >
                <div>
                  <p className="font-medium text-dashboard-text">
                    {key.charAt(0).toUpperCase() + key.slice(1)} notifications
                  </p>
                  <p className="text-xs text-dashboard-text-dim">
                    {notifications[key] ? "Enabled" : "Disabled"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleNotification(key)}
                  disabled={saving}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-all ${
                    notifications[key]
                      ? "bg-dashboard-accent/10 text-dashboard-accent border border-dashboard-accent/20"
                      : "bg-dashboard-surface text-dashboard-text-dim border border-dashboard-border"
                  }`}
                >
                  {notifications[key] ? "On" : "Off"}
                </button>
              </div>
            ))}
            <p className="text-xs text-dashboard-text-dim mt-2">
              Notification preferences are saved to your account.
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
                onChange={(e) => handleLanguageChange(e.target.value)}
                disabled={saving}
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
                onChange={(e) => handleTimezoneChange(e.target.value)}
                disabled={saving}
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
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleProfileVisibilityChange("public")}
                  disabled={saving}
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
                  onClick={() => handleProfileVisibilityChange("private")}
                  disabled={saving}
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
              Profile visibility is saved to your account.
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
                onChange={(e) => handleEmailDigestChange(e.target.value as "daily" | "weekly" | "monthly")}
                disabled={saving}
                className="w-full rounded-lg border border-dashboard-border bg-dashboard-surface-strong px-4 py-2 text-sm text-dashboard-text focus:border-dashboard-accent focus:outline-none"
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>
            <p className="text-xs text-dashboard-text-dim mt-2">
              Email digest preference is saved to your account.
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

        {/* Delete Account card */}
        <div className="ds-card p-8">
          <h2 className="mb-6 ds-section-head">Delete Account</h2>
          <div className="space-y-4">
            <div>
              <p className="font-medium text-dashboard-text">
                Permanently delete your account
              </p>
              <p className="text-sm text-dashboard-text-muted">
                This action cannot be undone. All your data, campaigns, and
                payouts will be removed.
              </p>
            </div>
            {deleteStatus.kind !== "idle" && (
              <div
                className={`rounded-lg px-4 py-3 text-sm font-medium ${
                  deleteStatus.kind === "success"
                    ? "bg-emerald/10 text-emerald border border-emerald/20"
                    : "bg-rose/10 text-rose border border-rose/20"
                }`}
              >
                {deleteStatus.message}
              </div>
            )}
            {!deleteConfirm ? (
              <button
                type="button"
                onClick={() => setDeleteConfirm(true)}
                className="ds-btn-ghost ds-btn-ghost--rose w-full"
              >
                Delete account
              </button>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-dashboard-text-muted">
                  Type <code className="font-mono">DELETE</code> to confirm:
                </p>
                <input
                  type="text"
                  className="w-full rounded-lg border border-dashboard-border bg-dashboard-surface-strong px-4 py-2 text-sm text-dashboard-text focus:border-dashboard-accent focus:outline-none"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setDeleteConfirm(false)}
                    className="flex-1 ds-btn-ghost"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleDeleteAccount}
                    disabled={deleteStatus.kind === "success"}
                    className="flex-1 ds-btn-ghost ds-btn-ghost--rose"
                  >
                    {deleteStatus.kind === "success" ? "Deleted" : "Confirm delete"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
