"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import DashboardShell from "@/components/dashboard/DashboardShell";
import payouts from "@/data/demo/payouts.json";

type Payout = (typeof payouts)[number];

function formatInr(value: number): string {
  return `₹${value.toLocaleString("en-IN")}`;
}

export default function EscrowPage() {
  const { logout } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push("/auth?tab=login");
    router.refresh();
  };

  // In-memory overlay of payouts for the session (lost on reload).
  const [allPayouts, setAllPayouts] = useState<Payout[]>(() => [...payouts]);

  const releasedPayouts = allPayouts.filter((p) => p.status === "released");
  const pendingPayouts = allPayouts.filter((p) => p.status === "pending");

  const totalPayout = (p: Payout) => p.creatorInr + p.editorInr + p.platformInr;

  const availableBalance = releasedPayouts.reduce((sum, p) => sum + totalPayout(p), 0);
  const pendingBalance = pendingPayouts.reduce((sum, p) => sum + totalPayout(p), 0);

  const creatorTotal = allPayouts.reduce((sum, p) => sum + p.creatorInr, 0);
  const editorTotal = allPayouts.reduce((sum, p) => sum + p.editorInr, 0);
  const platformTotal = allPayouts.reduce((sum, p) => sum + p.platformInr, 0);
  const grandTotal = creatorTotal + editorTotal + platformTotal;

  const handleRelease = (id: string) => {
    setAllPayouts((current) =>
      current.map((p) =>
        p.id === id && p.status === "pending" ? { ...p, status: "released" } : p
      )
    );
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

      <div className="mx-auto max-w-4xl space-y-8">
        {/* Balance strip */}
        <div className="ds-card p-6 ds-animate-in ds-lift" style={{ animationDelay: "0ms" }}>
          <h2 className="mb-6 ds-section-head">Balance</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="p-4 rounded-xl border border-dashboard-border bg-dashboard-surface-strong">
              <p className="text-xs font-medium text-dashboard-text-dim uppercase tracking-wider">
                Available balance
              </p>
              <p className="text-2xl font-semibold text-dashboard-text mt-1">
                {formatInr(availableBalance)}
              </p>
              <p className="text-xs text-dashboard-text-dim mt-1">
                Funds released to you.
              </p>
            </div>
            <div className="p-4 rounded-xl border border-dashboard-border bg-dashboard-surface-strong">
              <p className="text-xs font-medium text-dashboard-text-dim uppercase tracking-wider">
                Pending balance
              </p>
              <p className="text-2xl font-semibold text-dashboard-text mt-1">
                {formatInr(pendingBalance)}
              </p>
              <p className="text-xs text-dashboard-text-dim mt-1">
                Awaiting release.
              </p>
            </div>
          </div>
        </div>

        {/* Escrow split breakdown */}
        <div className="ds-card p-6 ds-animate-in ds-lift" style={{ animationDelay: "100ms" }}>
          <h2 className="mb-6 ds-section-head">Escrow Split Breakdown</h2>
          <p className="text-sm text-dashboard-text-muted mb-6">
            Total budget across all payouts, split between creator, editor, and
            platform fee.
          </p>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-lg border border-dashboard-border bg-dashboard-surface">
              <span className="text-dashboard-text-muted">Creator payout</span>
              <span className="font-semibold text-dashboard-text">{formatInr(creatorTotal)}</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border border-dashboard-border bg-dashboard-surface">
              <span className="text-dashboard-text-muted">Editor payout</span>
              <span className="font-semibold text-dashboard-text">{formatInr(editorTotal)}</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border border-dashboard-border bg-dashboard-surface">
              <span className="text-dashboard-text-muted">Platform fee</span>
              <span className="font-semibold text-dashboard-text">{formatInr(platformTotal)}</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border border-dashboard-accent/20 bg-dashboard-accent/5">
              <span className="font-medium text-dashboard-accent">Total budget</span>
              <span className="font-semibold text-dashboard-text">{formatInr(grandTotal)}</span>
            </div>
          </div>
        </div>

        {/* Pending payouts with release funds */}
        <div className="ds-card p-6 ds-animate-in ds-lift" style={{ animationDelay: "200ms" }}>
          <div className="flex items-center justify-between mb-6">
            <h2 className="ds-section-head">Pending Payouts</h2>
            <span className="text-xs font-medium text-dashboard-text-dim">
              {pendingPayouts.length} awaiting release
            </span>
          </div>

          {pendingPayouts.length === 0 ? (
            <div className="p-8 text-center text-dashboard-text-muted">
              No pending payouts.
            </div>
          ) : (
            <div className="space-y-3">
              {pendingPayouts.map((payout) => (
                <div
                  key={payout.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-lg border border-dashboard-border bg-dashboard-surface-strong"
                >
                  <div>
                    <p className="font-semibold text-dashboard-text">
                      Assignment {payout.assignmentId}
                    </p>
                    <p className="text-xs text-dashboard-text-dim">
                      Creator {formatInr(
                        payout.creatorInr
                      )} · Editor {formatInr(payout.editorInr)} · Platform {formatInr(
                      payout.platformInr
                    )}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-amber/10 text-amber-600 border border-amber/20">
                      Pending
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRelease(payout.id)}
                      className="ds-btn-glow text-xs px-3 py-1.5"
                    >
                      Release funds
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Transaction history */}
        <div className="ds-card p-6 ds-animate-in ds-lift" style={{ animationDelay: "300ms" }}>
          <h2 className="mb-6 ds-section-head">Transaction History</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-dashboard-border">
                  <th className="pb-3 text-xs font-medium text-dashboard-text-dim uppercase tracking-wider">
                    ID
                  </th>
                  <th className="pb-3 text-xs font-medium text-dashboard-text-dim uppercase tracking-wider">
                    Assignment
                  </th>
                  <th className="pb-3 text-xs font-medium text-dashboard-text-dim uppercase tracking-wider text-right">
                    Total
                  </th>
                  <th className="pb-3 text-xs font-medium text-dashboard-text-dim uppercase tracking-wider text-right">
                    Creator
                  </th>
                  <th className="pb-3 text-xs font-medium text-dashboard-text-dim uppercase tracking-wider text-right">
                    Editor
                  </th>
                  <th className="pb-3 text-xs font-medium text-dashboard-text-dim uppercase tracking-wider text-right">
                    Platform
                  </th>
                  <th className="pb-3 text-xs font-medium text-dashboard-text-dim uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dashboard-border">
                {allPayouts.map((payout) => (
                  <tr key={payout.id} className="text-sm">
                    <td className="py-3 text-dashboard-text-dim font-mono">
                      {payout.id}
                    </td>
                    <td className="py-3 text-dashboard-text">{payout.assignmentId}</td>
                    <td className="py-3 text-right text-dashboard-text font-semibold">
                      {formatInr(totalPayout(payout))}
                    </td>
                    <td className="py-3 text-right text-dashboard-text-muted">
                      {formatInr(payout.creatorInr)}
                    </td>
                    <td className="py-3 text-right text-dashboard-text-muted">
                      {formatInr(payout.editorInr)}
                    </td>
                    <td className="py-3 text-right text-dashboard-text-muted">
                      {formatInr(payout.platformInr)}
                    </td>
                    <td className="py-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-medium border ${
                          payout.status === "released"
                            ? "bg-emerald/10 text-emerald border-emerald/20"
                            : "bg-amber/10 text-amber-600 border-amber/20"
                        }`}
                      >
                        {payout.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
