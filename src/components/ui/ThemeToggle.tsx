"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { useToast } from "@/components/ui/ToastStack";

function subscribeNoop() {
  return () => undefined;
}

export default function ThemeToggle({ className = "" }: { className?: string }) {
  const { resolvedTheme, toggleThemeWithWipe } = useTheme();
  const { pushToast } = useToast();
  const mounted = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );

  const isDark = mounted ? resolvedTheme === "dark" : true;

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nextLabel = isDark ? "Light mode" : "Dark mode";
    toggleThemeWithWipe({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
    pushToast({
      title: `Switched to ${nextLabel}`,
      description: isDark
        ? "Warm Ivory canvas activated."
        : "Deep Charcoal canvas activated.",
      variant: "mint",
      durationMs: 2200,
    });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[var(--iw-border)] bg-[var(--iw-surface)] text-[var(--iw-text)] shadow-[2px_2px_0px_#082567] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#2EF2C9] hover:text-[var(--iw-accent-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2EF2C9] ${className}`}
    >
      {isDark ? (
        <Sun className="h-4 w-4" strokeWidth={2.4} aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4" strokeWidth={2.4} aria-hidden="true" />
      )}
    </button>
  );
}
