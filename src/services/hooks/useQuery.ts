// src/services/hooks/useQuery.ts
"use client";
import { useEffect, useState, useCallback } from "react";
import type { Meta } from "@/lib/http";

export function useQuery<T>(fn: () => Promise<{ data: T; meta?: Meta }>, deps: unknown[] = []) {
  const [state, set] = useState<{ data?: T; meta?: Meta; error?: Error; loading: boolean }>({ loading: true });
  const run = useCallback(() => {
    set((s) => ({ ...s, loading: true, error: undefined }));
    fn().then((r) => set({ data: r.data, meta: r.meta, loading: false }))
        .catch((error) => set({ error, loading: false }));
  }, [deps]);
  useEffect(() => {
    const timer = setTimeout(run, 0);
    return () => clearTimeout(timer);
  }, [run]);
  return { ...state, refetch: run };
}