"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { dashboardRoleFor, roleLabel } from "@/lib/roles";
import { api } from "@/services/apiClient";
import DashboardShell from "@/components/dashboard/DashboardShell";

type Payout = {
  id: string;
  assignmentId: string;
  creatorInr: number;
  editorInr: number;
  platformInr: number;
  status: "pending" | "released";
};

type EscrowConfig = {
  platformFeePercent?: number;
  payoutSchedule?: "weekly" | "monthly" | "on-demand";
  minimumPayoutThreshold?: number;
  autoReleaseEnabled?: boolean;
  autoReleaseDays?: number;
  payoutMethod?: "bank" | "upi";
  payoutDetails?: {
    accountHolder: string;
    accountNumber: string;
    ifsc: string;
    upiId: string;
  };
};

function formatInr(value: number): string {
  return `₹${value.toLocaleString("en-IN")}`;
}

export default function EscrowPage() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const role = dashboardRoleFor(user?.role);

  // Role gate: only creator / freelancer / editor can access escrow
  const allowedRoles = ["creator", "freelancer", "editor"];
  const isEscrowAllowed = user?.role ? allowedRoles.includes(user.role) : false;

  useEffect(() => {
    if (!isEscrowAllowed) {
      router.push("/dashboard");
    }
  }, [isEscrowAllowed, router]);

  if (!isEscrowAllowed) {
    return null;
  }

  // Loading / error state
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Data from API
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [config, setConfig] = useState<EscrowConfig | null>(null);
  const [availableBalance, setAvailableBalance] = useState(0);
  const [pendingBalance, setPendingBalance] = useState(0);

  // Local UI state (initialized from API config)
  const [platformFeePercent, setPlatformFeePercent] = useState(20);
  const [payoutSchedule, setPayoutSchedule] = useState<"weekly" | "monthly" | "on-demand">("weekly");
  const [minimumPayoutThreshold, setMinimumPayoutThreshold] = useState(500);
  const [autoReleaseEnabled, setAutoReleaseEnabled] = useState(false);
  const [autoReleaseDays, setAutoReleaseDays] = useState(7);
  const [payoutMethod, setPayoutMethod] = useState<"bank" | "upi">("bank");
  const [payoutDetails, setPayoutDetails] = useState({
    accountHolder: "",
    accountNumber: "",
    ifsc: "",
    upiId: "",
  });

  // Fetch payouts + config + balances on mount
  useEffect(() => {
    let mounted = true;
    const loadEscrow = async () => {
      try {
        const { data } = await api<{
          payouts: Payout[];
          config: EscrowConfig | null;
          balances: { availableBalance: number; pendingBalance: number };
        }>("/api/escrow");
        if (mounted) {
          setPayouts(data.payouts);
          setConfig(data.config);
          setAvailableBalance(data.balances.availableBalance);
          setPendingBalance(data.balances.pendingBalance);

          // Initialize local UI state from config
          if (data.config) {
            setPlatformFeePercent(data.config.platformFeePercent ?? 20);
            setPayoutSchedule(data.config.payoutSchedule ?? "weekly");
            setMinimumPayoutThreshold(data.config.minimumPayoutThreshold ?? 500);
            setAutoReleaseEnabled(data.config.autoReleaseEnabled ?? false);
            setAutoReleaseDays(data.config.autoReleaseDays ?? 7);
            setPayoutMethod(data.config.payoutMethod ?? "bank");
            setPayoutDetails(data.config.payoutDetails ?? {
              accountHolder: "",
              accountNumber: "",
              ifsc: "",
              upiId: "",
            });
          }
        }
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err.message : "Failed to load escrow data.");
        }
      } finally {
        if (mounted) setIsLoading(false);
      }
    };
    loadEscrow();
    return () => { mounted = false; };
  }, []);

  // Persist escrow config via PATCH /api/escrow
  const saveConfig = useCallback(
    async (patch: EscrowConfig) => {
      setSaving(true);
      setError(null);
      try {
        await api<EscrowConfig>("/api/escrow", {
          method: "PATCH",
          body: JSON.stringify(patch),
        });
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to save escrow config.";
        setError(message);
        throw err;
      } finally {
        setSaving(false);
      }
    },
    []
  );

  // Release payout via POST /api/escrow
  const handleRelease = useCallback(
    async (payoutId: string) => {
      setSaving(true);
      setError(null);
      try {
        const { data } = await api<Payout>("/api/escrow", {
          method: "POST",
          body: JSON.stringify({ payoutId }),
        });
        setPayouts((current) =>
          current.map((p) => (p.id === payoutId ? data : p))
        );
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to release payout."
        );
      } finally {
        setSaving(false);
      }
    },
    []
  );

  // Config change handlers
  const handleFeeChange = (value: number) => {
    setPlatformFeePercent(value);
    void saveConfig({ platformFeePercent: value });
  };

  const handleToggleAutoRelease = () => {
    const next = !autoReleaseEnabled;
    setAutoReleaseEnabled(next);
    void saveConfig({ autoReleaseEnabled: next });
  };

  const handleAutoReleaseDaysChange = (value: number) => {
    setAutoReleaseDays(value);
    void saveConfig({ autoReleaseDays: value });
  };

  const handlePayoutScheduleChange = (value: "weekly" | "monthly" | "on-demand") => {
    setPayoutSchedule(value);
    void saveConfig({ payoutSchedule: value });
  };

  const handleMinimumThresholdChange = (value: number) => {
    setMinimumPayoutThreshold(value);
    void saveConfig({ minimumPayoutThreshold: value });
  };

  const handlePayoutMethodChange = (method: "bank" | "upi") => {
    setPayoutMethod(method);
    void saveConfig({ payoutMethod: method });
  };

  const handlePayoutDetailChange = (
    field: keyof typeof payoutDetails,
    value: string
  ) => {
    setPayoutDetails({ ...payoutDetails, [field]: value });
    void saveConfig({ payoutDetails: { ...payoutDetails, [field]: value } });
  };

  const totalPayout = (p: Payout) => p.creatorInr + p.editorInr + p.platformInr;

  const recalculateSplit = (totalBudget: number) => {
    const platformFee = Math.round((totalBudget * platformFeePercent) / 100);
    const remaining = totalBudget - platformFee;
    const creatorShare = Math.round(remaining * 0.75);
    const editorShare = remaining - creatorShare;
    return { platformFee, creatorShare, editorShare };
  };

  const releasedPayouts = payouts.filter((p) => p.status === "released");
  const pendingPayouts = payouts.filter((p) => p.status === "pending");

  const grandTotalBudget = payouts.reduce((sum, p) => sum + totalPayout(p), 0);
  const { platformFee, creatorShare, editorShare } = recalculateSplit(
    grandTotalBudget
  );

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
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-dashboard-surface-strong border border-dashboard-border text-rose">
          <span className="text-3xl">$</span>
        </div>
        <p className="ds-eyebrow">Escrow & Payouts</p>
        <h1 className="ds-headline mb-4">Escrow & Payouts</h1>
        <p className="mx-auto max-w-2xl ds-body">
          Configure escrow splits, release pending payouts, and manage payout methods.
        </p>
      </div>

      {error && (
        <div className="mx-auto max-w-5xl">
          <div className="rounded-lg border border-rose/20 bg-rose/10 px-4 py-3 text-sm text-rose mb-6">
            {error}
          </div>
        </div>
      )}

      <div className="mx-auto max-w-5xl space-y-8">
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

        {/* Escrow Configuration */}
        <div className="ds-card p-6 ds-animate-in ds-lift" style={{ animationDelay: "100ms" }}>
          <h2 className="mb-6 ds-section-head">Escrow Configuration</h2>
          <p className="text-sm text-dashboard-text-muted mb-6">
            Adjust platform fee and auto-release rules. Changes apply to pending payouts.
          </p>
          <div className="space-y-5">
            {/* Platform Fee */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <div>
                  <p className="font-medium text-dashboard-text">Platform fee</p>
                  <p className="text-xs text-dashboard-text-dim">
                    Percentage deducted from each campaign budget
                  </p>
                </div>
                <span className="text-lg font-semibold text-dashboard-accent">
                  {platformFeePercent}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="30"
                step="1"
                value={platformFeePercent}
                onChange={(e) => handleFeeChange(parseInt(e.target.value) || 0)}
                disabled={saving}
                className="w-full h-2 bg-dashboard-surface rounded-lg appearance-none cursor-pointer accent-saffron"
              />
              <p className="text-xs text-dashboard-text-dim mt-1">
                Current platform fee on pending payouts: {formatInr(platformFee)}
              </p>
            </div>

            {/* Auto Release */}
            <div className="flex items-center justify-between p-4 rounded-lg border border-dashboard-border bg-dashboard-surface-strong">
              <div>
                <p className="font-medium text-dashboard-text">Auto-release pending payouts</p>
                <p className="text-xs text-dashboard-text-dim">
                  Automatically release funds after {autoReleaseDays} days
                </p>
              </div>
              <button
                type="button"
                onClick={handleToggleAutoRelease}
                disabled={saving}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-all ${
                  autoReleaseEnabled
                    ? "bg-dashboard-accent/10 text-dashboard-accent border border-dashboard-accent/20"
                    : "bg-dashboard-surface text-dashboard-text-dim border border-dashboard-border"
                }`}
              >
                {autoReleaseEnabled ? "On" : "Off"}
              </button>
            </div>

            {autoReleaseEnabled && (
              <div className="ml-8 space-y-2">
                <div>
                  <label className="block text-xs font-medium text-dashboard-text-dim mb-1">
                    Auto-release after (days)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="30"
                    value={autoReleaseDays}
                    onChange={(e) => handleAutoReleaseDaysChange(parseInt(e.target.value) || 1)}
                    disabled={saving}
                    className="w-24 rounded-lg border border-dashboard-border bg-dashboard-surface px-3 py-1.5 text-sm text-dashboard-text focus:border-dashboard-accent"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Recalculated Split Breakdown */}
        <div className="ds-card p-6 ds-animate-in ds-lift" style={{ animationDelay: "200ms" }}>
          <h2 className="mb-6 ds-section-head">Escrow Split Breakdown</h2>
          <p className="text-sm text-dashboard-text-muted mb-6">
            Total budget across all payouts, split using current {platformFeePercent}% platform fee.
          </p>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-lg border border-dashboard-border bg-dashboard-surface">
              <span className="text-dashboard-text-muted">Creator payout (75%)</span>
              <span className="font-semibold text-dashboard-text">{formatInr(creatorShare)}</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border border-dashboard-border bg-dashboard-surface">
              <span className="text-dashboard-text-muted">Editor payout (25%)</span>
              <span className="font-semibold text-dashboard-text">{formatInr(editorShare)}</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border border-dashboard-border bg-dashboard-surface">
              <span className="text-dashboard-text-muted">Platform fee ({platformFeePercent}%)</span>
              <span className="font-semibold text-dashboard-text">{formatInr(platformFee)}</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border border-dashboard-accent/20 bg-dashboard-accent/5">
              <span className="font-medium text-dashboard-accent">Total budget</span>
              <span className="font-semibold text-dashboard-text">{formatInr(grandTotalBudget)}</span>
            </div>
          </div>
        </div>

        {/* Payout Method */}
        <div className="ds-card p-6 ds-animate-in ds-lift" style={{ animationDelay: "300ms" }}>
          <h2 className="mb-6 ds-section-head">Payout Method</h2>
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => handlePayoutMethodChange("bank")}
                disabled={saving}
                className={`flex-1 py-3 rounded-lg border transition-all ${
                  payoutMethod === "bank"
                    ? "bg-dashboard-accent/10 text-dashboard-accent border-dashboard-accent"
                    : "border-dashboard-border text-dashboard-text-muted hover:text-dashboard-text"
                }`}
              >
                Bank Transfer
              </button>
              <button
                type="button"
                onClick={() => handlePayoutMethodChange("upi")}
                disabled={saving}
                className={`flex-1 py-3 rounded-lg border transition-all ${
                  payoutMethod === "upi"
                    ? "bg-dashboard-accent/10 text-dashboard-accent border-dashboard-accent"
                    : "border-dashboard-border text-dashboard-text-muted hover:text-dashboard-text"
                }`}
              >
                UPI
              </button>
            </div>
            {payoutMethod === "bank" && (
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-dashboard-text mb-1">
                    Account holder name
                  </label>
                  <input
                    value={payoutDetails.accountHolder}
                    onChange={(e) => handlePayoutDetailChange("accountHolder", e.target.value)}
                    disabled={saving}
                    className="w-full rounded-lg border border-dashboard-border bg-dashboard-surface-strong px-4 py-2 text-sm text-dashboard-text focus:border-dashboard-accent"
                    placeholder="e.g. Rahul Sharma"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-dashboard-text mb-1">
                    Account number
                  </label>
                  <input
                    value={payoutDetails.accountNumber}
                    onChange={(e) => handlePayoutDetailChange("accountNumber", e.target.value)}
                    disabled={saving}
                    className="w-full rounded-lg border border-dashboard-border bg-dashboard-surface-strong px-4 py-2 text-sm text-dashboard-text focus:border-dashboard-accent"
                    placeholder="e.g. 1234567890"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-dashboard-text mb-1">
                    IFSC code
                  </label>
                  <input
                    value={payoutDetails.ifsc}
                    onChange={(e) => handlePayoutDetailChange("ifsc", e.target.value)}
                    disabled={saving}
                    className="w-full rounded-lg border border-dashboard-border bg-dashboard-surface-strong px-4 py-2 text-sm text-dashboard-text focus:border-dashboard-accent"
                    placeholder="e.g. HDFC0001234"
                  />
                </div>
              </div>
            )}
            {payoutMethod === "upi" && (
              <div>
                <label className="block text-sm font-medium text-dashboard-text mb-1">
                  UPI ID
                </label>
                <input
                  value={payoutDetails.upiId}
                  onChange={(e) => handlePayoutDetailChange("upiId", e.target.value)}
                  disabled={saving}
                  className="w-full rounded-lg border border-dashboard-border bg-dashboard-surface-strong px-4 py-2 text-sm text-dashboard-text focus:border-dashboard-accent"
                  placeholder="e.g. rahul@upi"
                />
              </div>
            )}
            <p className="text-xs text-dashboard-text-dim mt-2">
              Payout method is saved to your account and used for future withdrawals.
            </p>
          </div>
        </div>

        {/* Payout Schedule */}
        <div className="ds-card p-6 ds-animate-in ds-lift" style={{ animationDelay: "350ms" }}>
          <h2 className="mb-6 ds-section-head">Payout Schedule</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-dashboard-text mb-2">
                Payout frequency
              </label>
              <select
                value={payoutSchedule}
                onChange={(e) => handlePayoutScheduleChange(e.target.value as "weekly" | "monthly" | "on-demand")}
                disabled={saving}
                className="w-full rounded-lg border border-dashboard-border bg-dashboard-surface-strong px-4 py-2 text-sm text-dashboard-text focus:border-dashboard-accent focus:outline-none"
              >
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="on-demand">On-demand</option>
              </select>
            </div>
            <p className="text-xs text-dashboard-text-dim mt-2">
              Payout schedule is saved to your account.
            </p>
          </div>
        </div>

        {/* Minimum Payout Threshold */}
        <div className="ds-card p-6 ds-animate-in ds-lift" style={{ animationDelay: "400ms" }}>
          <h2 className="mb-6 ds-section-head">Minimum Payout Threshold</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-dashboard-text mb-2">
                Minimum threshold (₹)
              </label>
              <input
                type="number"
                min="0"
                value={minimumPayoutThreshold}
                onChange={(e) => handleMinimumThresholdChange(parseInt(e.target.value) || 0)}
                disabled={saving}
                className="w-full rounded-lg border border-dashboard-border bg-dashboard-surface-strong px-4 py-2 text-sm text-dashboard-text focus:border-dashboard-accent focus:outline-none"
                placeholder="e.g. 500"
              />
            </div>
            <p className="text-xs text-dashboard-text-dim mt-2">
              Payouts below this amount will be held until the threshold is met.
            </p>
          </div>
        </div>

        {/* Held Funds Breakdown */}
        <div className="ds-card p-6 ds-animate-in ds-lift" style={{ animationDelay: "450ms" }}>
          <h2 className="mb-6 ds-section-head">Held Funds Breakdown</h2>
          <p className="text-sm text-dashboard-text-muted mb-6">
            Pending payouts held until release, with creator share, editor share, and platform fee per assignment.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-dashboard-border">
                  <th className="pb-3 text-xs font-medium text-dashboard-text-dim uppercase tracking-wider">Assignment</th>
                  <th className="pb-3 text-xs font-medium text-dashboard-text-dim uppercase tracking-wider text-right">Creator Share</th>
                  <th className="pb-3 text-xs font-medium text-dashboard-text-dim uppercase tracking-wider text-right">Editor Share</th>
                  <th className="pb-3 text-xs font-medium text-dashboard-text-dim uppercase tracking-wider text-right">Platform Fee</th>
                  <th className="pb-3 text-xs font-medium text-dashboard-text-dim uppercase tracking-wider text-right">Total Held</th>
                  <th className="pb-3 text-xs font-medium text-dashboard-text-dim uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dashboard-border">
                {pendingPayouts.map((payout) => {
                  const split = recalculateSplit(totalPayout(payout));
                  const heldTotal = split.creatorShare + split.editorShare + split.platformFee;
                  return (
                    <tr key={payout.id} className="text-sm">
                      <td className="py-3 text-dashboard-text font-mono">{payout.assignmentId}</td>
                      <td className="py-3 text-right text-dashboard-text">{formatInr(split.creatorShare)}</td>
                      <td className="py-3 text-right text-dashboard-text">{formatInr(split.editorShare)}</td>
                      <td className="py-3 text-right text-dashboard-text">{formatInr(split.platformFee)}</td>
                      <td className="py-3 text-right text-dashboard-text font-semibold">{formatInr(heldTotal)}</td>
                      <td className="py-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-amber/10 text-amber-600 border border-amber/20">
                          Pending
                        </span>
                      </td>
                    </tr>
                  );
                })}
                {pendingPayouts.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-dashboard-text-muted">
                      No held funds.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pending payouts with release funds */}
        <div className="ds-card p-6 ds-animate-in ds-lift" style={{ animationDelay: "400ms" }}>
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
              {pendingPayouts.map((payout) => {
                const split = recalculateSplit(totalPayout(payout));
                return (
                  <div
                    key={payout.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-lg border border-dashboard-border bg-dashboard-surface-strong"
                  >
                    <div>
                      <p className="font-semibold text-dashboard-text">
                        Assignment {payout.assignmentId}
                      </p>
                      <p className="text-xs text-dashboard-text-dim">
                        Creator {formatInr(split.creatorShare)} · Editor {formatInr(split.editorShare)} · Platform {formatInr(split.platformFee)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-amber/10 text-amber-600 border border-amber/20">
                        Pending
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRelease(payout.id)}
                        disabled={saving}
                        className="ds-btn-glow text-xs px-3 py-1.5"
                      >
                        Release funds
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Transaction history */}
        <div className="ds-card p-6 ds-animate-in ds-lift" style={{ animationDelay: "500ms" }}>
          <h2 className="mb-6 ds-section-head">Transaction History</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-dashboard-border">
                  <th className="pb-3 text-xs font-medium text-dashboard-text-dim uppercase tracking-wider">ID</th>
                  <th className="pb-3 text-xs font-medium text-dashboard-text-dim uppercase tracking-wider">Assignment</th>
                  <th className="pb-3 text-xs font-medium text-dashboard-text-dim uppercase tracking-wider text-right">Total</th>
                  <th className="pb-3 text-xs font-medium text-dashboard-text-dim uppercase tracking-wider text-right">Creator</th>
                  <th className="pb-3 text-xs font-medium text-dashboard-text-dim uppercase tracking-wider text-right">Editor</th>
                  <th className="pb-3 text-xs font-medium text-dashboard-text-dim uppercase tracking-wider text-right">Platform</th>
                  <th className="pb-3 text-xs font-medium text-dashboard-text-dim uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dashboard-border">
                {payouts.map((payout) => {
                  const split = recalculateSplit(totalPayout(payout));
                  return (
                    <tr key={payout.id} className="text-sm">
                      <td className="py-3 text-dashboard-text-dim font-mono">{payout.id}</td>
                      <td className="py-3 text-dashboard-text">{payout.assignmentId}</td>
                      <td className="py-3 text-right text-dashboard-text font-semibold">{formatInr(totalPayout(payout))}</td>
                      <td className="py-3 text-right text-dashboard-text-muted">{formatInr(split.creatorShare)}</td>
                      <td className="py-3 text-right text-dashboard-text-muted">{formatInr(split.editorShare)}</td>
                      <td className="py-3 text-right text-dashboard-text-muted">{formatInr(split.platformFee)}</td>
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
                  );
                })}
                {payouts.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-dashboard-text-muted">
                      No transactions.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
