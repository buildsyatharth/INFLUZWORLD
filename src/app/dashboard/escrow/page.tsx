"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import DashboardShell from "@/components/dashboard/DashboardShell";

export default function EscrowPage() {
  const { logout } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push("/auth?tab=login");
    router.refresh();
  };

  return (
    <DashboardShell
      user={{
        id: "",
        name: "Demo User",
        role: "creator",
      }}
      role="creator"
    >
      <div className="text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-dashboard-surface-strong border border-dashboard-border text-rose">
          <span className="text-3xl">$</span>
        </div>
        <p className="ds-eyebrow">Escrow & Payouts</p>
        <h1 className="ds-headline mb-4">Escrow & Payouts</h1>
        <p className="mx-auto max-w-2xl ds-body">
          View balances, pending payouts, and release funds.
        </p>
      </div>
    </DashboardShell>
  );
}
