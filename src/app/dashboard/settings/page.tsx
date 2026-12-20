"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { dashboardRoleFor, roleLabel } from "@/lib/roles";
import DashboardShell from "@/components/dashboard/DashboardShell";

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push("/auth?tab=login");
    router.refresh();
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

      <div className="mx-auto max-w-lg">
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
      </div>
    </DashboardShell>
  );
}
