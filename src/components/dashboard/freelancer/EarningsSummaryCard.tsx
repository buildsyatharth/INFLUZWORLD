"use client";

import { Receipt, ShieldCheck } from "lucide-react";
import { DEMO_PLATFORM_FEE_RATE } from "@/lib/demo-data";
import NumberOdometer from "@/components/ui/NumberOdometer";

type EarningsSummaryCardProps = {
  grossTotalInr: number;
};

export default function EarningsSummaryCard({
  grossTotalInr,
}: EarningsSummaryCardProps) {
  const feeTotal = Math.round(grossTotalInr * DEMO_PLATFORM_FEE_RATE);
  const netTotal = grossTotalInr - feeTotal;
  const draftNet = Math.round(netTotal * 0.6);
  const revNet = Math.round(netTotal * 0.2);
  const finalNet = Math.max(0, netTotal - draftNet - revNet);

  return (
    <section className="rounded-[28px] border-2 border-[#082567] bg-[var(--iw-surface)] p-6 shadow-[4px_4px_0px_#8B5CF6]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#8B5CF6] bg-[#082567] text-[#F4F7FA]">
            <Receipt className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-[var(--iw-text)]">
              Earnings &amp; Transparent Cut Summary{" "}
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--iw-muted)]">
                · Demo
              </span>
            </h2>
            <p className="text-xs text-[var(--iw-muted)]">
              Clear payout math across your 60 / 20 / 20 escrow milestones—no
              hidden agency commissions.
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#0E1117] bg-[#8B5CF6] px-3 py-1 font-mono text-xs font-bold uppercase text-white">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          10% Demo Service Fee
        </span>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border-2 border-[var(--iw-border)] bg-[var(--iw-surface-alt)] p-4">
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--iw-muted)]">
            Gross Brief Value
          </p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-[var(--iw-text)]">
            ₹<NumberOdometer value={grossTotalInr.toLocaleString("en-IN")} />
          </p>
        </div>

        <div className="rounded-2xl border-2 border-[var(--iw-border)] bg-[var(--iw-surface-alt)] p-4">
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--iw-muted)]">
            Platform Cut / Fee
          </p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-[var(--iw-muted)]">
            −₹<NumberOdometer value={feeTotal.toLocaleString("en-IN")} />
          </p>
        </div>

        <div className="rounded-2xl border-2 border-[#8B5CF6] bg-[#082567] p-4 shadow-[3px_3px_0px_#8B5CF6]">
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#8B5CF6]">
            Net Freelancer Payout
          </p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-[#F4F7FA]">
            ₹<NumberOdometer value={netTotal.toLocaleString("en-IN")} />
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 border-t-2 border-dashed border-[var(--iw-dashed)] pt-5 sm:grid-cols-3">
        {[
          { label: "60% First Draft (Net)", value: draftNet },
          { label: "20% Revisions (Net)", value: revNet },
          { label: "20% Final Sign-Off (Net)", value: finalNet },
        ].map((item) => (
          <div
            key={item.label}
            className="flex items-center justify-between rounded-xl border border-[var(--iw-border)] bg-[var(--iw-surface-alt)] px-4 py-2.5 text-xs"
          >
            <span className="font-semibold text-[var(--iw-muted)]">
              {item.label}
            </span>
            <span className="font-mono font-bold text-[var(--role-accent-text)]">
              ₹{item.value.toLocaleString("en-IN")}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
