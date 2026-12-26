"use client";

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Info, Sparkles, X } from "lucide-react";

type ToastVariant = "info" | "success" | "mint";

type ToastItem = {
  id: number;
  title: string;
  description?: string;
  variant: ToastVariant;
};

type ToastInput = {
  title: string;
  description?: string;
  variant?: ToastVariant;
  durationMs?: number;
};

type ToastContextValue = {
  pushToast: (input: ToastInput) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

const VARIANT_STYLES: Record<
  ToastVariant,
  { border: string; badge: string; Icon: typeof Info }
> = {
  info: {
    border: "border-[#082567]",
    badge: "bg-[#082567] text-[#F4F7FA]",
    Icon: Info,
  },
  success: {
    border: "border-[#2EF2C9]",
    badge: "bg-[#2EF2C9] text-[#0E1117]",
    Icon: CheckCircle2,
  },
  mint: {
    border: "border-[#2EF2C9]",
    badge: "bg-[#2EF2C9] text-[#0E1117]",
    Icon: Sparkles,
  },
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const counterRef = useRef(1);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback(
    ({ title, description, variant = "info", durationMs = 3200 }: ToastInput) => {
      const id = counterRef.current++;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, variant }]);
      window.setTimeout(() => {
        dismiss(id);
      }, durationMs);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ pushToast }}>
      {children}
      <div
        aria-live="polite"
        aria-label="Notifications"
        className="pointer-events-none fixed bottom-5 right-5 z-[120] flex w-[min(360px,calc(100vw-2.5rem))] flex-col gap-2.5"
      >
        <AnimatePresence initial={false}>
          {toasts.map((toast, idx) => {
            const style = VARIANT_STYLES[toast.variant];
            const Icon = style.Icon;
            return (
              <motion.div
                key={toast.id}
                layout
                initial={{ opacity: 0, y: 18, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 - Math.min(idx, 2) * 0.015 }}
                exit={{ opacity: 0, x: 32, scale: 0.94 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className={`pointer-events-auto flex items-start gap-3 rounded-2xl border-2 bg-[var(--iw-surface)] p-3.5 text-[var(--iw-text)] shadow-[4px_4px_0px_#082567] ${style.border}`}
              >
                <span
                  className={`mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${style.badge}`}
                >
                  <Icon className="h-4 w-4" strokeWidth={2.4} aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold leading-snug text-[var(--iw-text)]">
                    {toast.title}
                  </p>
                  {toast.description && (
                    <p className="mt-0.5 text-xs leading-snug text-[var(--iw-muted)]">
                      {toast.description}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => dismiss(toast.id)}
                  aria-label="Dismiss notification"
                  className="rounded-lg p-1 text-[var(--iw-muted)] transition-colors hover:text-[var(--iw-text)]"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={2.4} aria-hidden="true" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return {
      pushToast: () => undefined,
    };
  }
  return ctx;
}
