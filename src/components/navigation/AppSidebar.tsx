"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  X,
  type LucideIcon,
} from "lucide-react";
import ThemeToggle from "@/components/ui/ThemeToggle";

export type SidebarNavItem = {
  id: string;
  label: string;
  href?: string;
  badge?: string;
  Icon: LucideIcon;
};

export type SidebarNavGroup = {
  heading?: string;
  items: readonly SidebarNavItem[];
};

type AppSidebarProps = {
  variant: "landing" | "dashboard";
  groups: readonly SidebarNavGroup[];
  activeId?: string;
  onSelectItem?: (item: SidebarNavItem) => void;
  roleBadge?: string;
  user?: { name: string; subtitle: string; initials: string };
  onSignOut?: () => void;
  /** Desktop collapsed icon-rail state (dashboard variant only). */
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  /** Drawer open state (mobile always; desktop too for landing variant). */
  drawerOpen: boolean;
  onCloseDrawer: () => void;
};

export default function AppSidebar({
  variant,
  groups,
  activeId,
  onSelectItem,
  roleBadge,
  user,
  onSignOut,
  collapsed = false,
  onToggleCollapse,
  drawerOpen,
  onCloseDrawer,
}: AppSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  // Close drawer on Escape key press.
  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseDrawer();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen, onCloseDrawer]);

  const handleClick = (item: SidebarNavItem) => {
    onSelectItem?.(item);
    if (item.href) {
      if (item.href.startsWith("/#")) {
        const hash = item.href.slice(1);
        if (pathname === "/") {
          const target = document.querySelector(hash);
          target?.scrollIntoView({ behavior: "smooth" });
        } else {
          router.push(item.href);
        }
      } else if (item.href !== pathname) {
        router.push(item.href);
      }
    }
    onCloseDrawer();
  };

  const renderInner = (isRail: boolean, showCloseButton: boolean) => (
    <div className="flex h-full flex-col bg-[var(--iw-surface)] text-[var(--iw-text)]">
      {/* Header */}
      <div
        className={`border-b-2 border-[var(--iw-border)] py-4 ${
          isRail ? "px-3 text-center" : "px-5"
        }`}
      >
        <div
          className={`flex items-center gap-2.5 ${
            isRail ? "justify-center" : "justify-between"
          }`}
        >
          <Link
            href="/"
            onClick={onCloseDrawer}
            className="group inline-flex items-center gap-2.5"
          >
            <Image
              src="/logo.png"
              alt="InfluZWorld"
              width={32}
              height={32}
              className="h-8 w-8 shrink-0 rounded-xl border border-[var(--iw-border)] bg-black p-1 object-contain"
            />
            {!isRail && (
              <span className="text-base font-bold tracking-[-0.03em] text-[var(--iw-text)]">
                InfluZWorld
              </span>
            )}
          </Link>

          {showCloseButton && (
            <button
              type="button"
              onClick={onCloseDrawer}
              aria-label="Close sidebar"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--iw-border)] bg-[var(--iw-surface-alt)] text-[var(--iw-text)] transition-colors hover:border-[#2EF2C9]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {!isRail && roleBadge && (
          <span className="mt-3 inline-flex items-center rounded-full border border-[var(--role-accent)]/70 bg-[#082567] px-3 py-1 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[var(--role-accent)]">
            {roleBadge}
          </span>
        )}

        {variant === "dashboard" && onToggleCollapse && !showCloseButton && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={isRail ? "Expand sidebar" : "Collapse sidebar"}
            title={isRail ? "Expand sidebar" : "Collapse sidebar"}
            className={`mt-3 inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-[var(--iw-border)] bg-[var(--iw-surface-alt)] text-xs font-semibold text-[var(--iw-muted)] transition-colors hover:border-[#2EF2C9] hover:text-[var(--iw-accent-text)] ${
              isRail ? "w-10" : "w-full px-2.5"
            }`}
          >
            {isRail ? (
              <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
            ) : (
              <>
                <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
                <span>Collapse rail</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Nav Groups */}
      <nav
        className="flex-1 space-y-5 overflow-y-auto px-3 py-4"
        aria-label="Sidebar navigation"
      >
        {groups.map((group, gIdx) => (
          <div key={group.heading ?? `group-${gIdx}`} className="space-y-1">
            {!isRail && group.heading && (
              <p className="mb-2 px-2.5 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[var(--iw-muted)]">
                {group.heading}
              </p>
            )}
            {group.items.map((item) => {
              const Icon = item.Icon;
              const isRouteActive =
                item.href &&
                !item.href.startsWith("/#") &&
                pathname === item.href;
              const active = Boolean(isRouteActive || activeId === item.id);

              return (
                <button
                  key={item.id}
                  type="button"
                  title={isRail ? item.label : undefined}
                  aria-label={item.label}
                  aria-current={active ? "page" : undefined}
                  onClick={() => handleClick(item)}
                  className={`flex w-full items-center gap-3 rounded-xl py-2.5 text-sm font-semibold transition-all duration-150 ${
                    isRail ? "justify-center px-0" : "px-3 text-left"
                  } ${
                    active
                      ? "border-2 border-[var(--role-accent)] bg-[#082567] text-[#F4F7FA] shadow-[3px_3px_0px_var(--role-accent)]"
                      : "border-2 border-transparent text-[var(--iw-muted)] hover:border-[var(--iw-border)] hover:bg-[var(--iw-surface-alt)] hover:text-[var(--iw-text)]"
                  }`}
                >
                  <Icon
                    className="h-4 w-4 shrink-0"
                    strokeWidth={2.2}
                    aria-hidden="true"
                  />
                  {!isRail && (
                    <>
                      <span className="truncate">{item.label}</span>
                      {item.badge && (
                        <span className="ml-auto rounded-full bg-[var(--role-accent)] px-2 py-0.5 font-mono text-xs font-bold text-[var(--role-accent-ink)]">
                          {item.badge}
                        </span>
                      )}
                    </>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Bottom Controls */}
      <div className="space-y-3 border-t-2 border-[var(--iw-border)] p-3.5">
        <div
          className={`flex items-center rounded-xl border border-[var(--iw-border)] bg-[var(--iw-surface-alt)] px-2.5 py-2 ${
            isRail ? "justify-center" : "justify-between"
          }`}
        >
          {!isRail && (
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[var(--iw-muted)]">
              Theme
            </span>
          )}
          <ThemeToggle className="!h-8 !w-8" />
        </div>

        {user && (
          <div
            className={`flex items-center gap-2.5 rounded-xl border border-[var(--iw-border)] bg-[var(--iw-surface-alt)] p-2 ${
              isRail ? "justify-center" : ""
            }`}
          >
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--role-accent)] bg-[#082567] font-mono text-[11px] font-bold text-[#F4F7FA]">
              {user.initials}
            </span>
            {!isRail && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-[var(--iw-text)]">
                  {user.name}
                </p>
                <p className="truncate font-mono text-xs font-medium text-[var(--iw-muted)]">
                  {user.subtitle}
                </p>
              </div>
            )}
          </div>
        )}

        {!isRail && (
          <div className={onSignOut ? "grid grid-cols-2 gap-2" : "block"}>
            <Link
              href="/"
              onClick={onCloseDrawer}
              className="inline-flex h-9 w-full items-center justify-center gap-1 rounded-full border-2 border-[var(--iw-border)] bg-[var(--iw-surface-alt)] text-xs font-semibold text-[var(--iw-text)] transition-colors hover:border-[#2EF2C9]"
            >
              <Home className="h-3.5 w-3.5" aria-hidden="true" />
              Home
            </Link>
            {onSignOut && (
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex h-9 items-center justify-center gap-1 rounded-full border-2 border-[var(--iw-border)] bg-[var(--iw-surface-alt)] text-xs font-semibold text-[var(--iw-text)] transition-colors hover:border-[#082567] hover:bg-[#082567] hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Sign out
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Fixed desktop collapsible rail (dashboard variant) */}
      {variant === "dashboard" && (
        <aside
          className={`fixed inset-y-0 left-0 z-40 hidden border-r-2 border-[var(--iw-border)] transition-[width] duration-200 ease-out lg:block ${
            collapsed ? "w-20" : "w-64"
          }`}
        >
          {renderInner(collapsed, false)}
        </aside>
      )}

      {/* Slide-in overlay drawer (mobile on all variants; desktop too on landing) */}
      {drawerOpen && (
        <div
          className={`fixed inset-0 z-50 flex ${
            variant === "dashboard" ? "lg:hidden" : ""
          }`}
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-[#0E1117]/70 backdrop-blur-sm"
            onClick={onCloseDrawer}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] border-r-2 border-[var(--iw-border)] shadow-2xl">
            {renderInner(false, true)}
          </aside>
        </div>
      )}
    </>
  );
}
