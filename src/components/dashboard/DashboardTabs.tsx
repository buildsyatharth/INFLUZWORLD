"use client";

import type { DashboardTab, DashboardTabId } from "@/lib/roles";

export default function DashboardTabs({
  tabs,
  activeTab,
  onSelect,
}: {
  tabs: DashboardTab[];
  activeTab: DashboardTabId;
  onSelect: (id: DashboardTabId) => void;
}) {
  return (
    <div
      role="tablist"
      aria-label="Dashboard sections"
      className="flex items-center gap-1 overflow-x-auto border-b border-slate-200 dark:border-[#242832]"
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`dashboard-tab-${tab.id}`}
            aria-selected={isActive}
            aria-controls={`dashboard-panel-${tab.id}`}
            onClick={() => onSelect(tab.id)}
            className={`-mb-px flex items-center gap-2 whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sapphire-500 ${
              isActive
                ? "border-sapphire-600 text-sapphire-600 dark:text-sapphire-400"
                : "border-transparent text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
            }`}
          >
            {tab.label}
            {tab.soon ? (
              <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:bg-[#14161C] dark:text-slate-400">
                Soon
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
