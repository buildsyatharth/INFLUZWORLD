/**
 * src/hooks/useCreators.ts — Hook layer.
 * Layer rule: UI -> hooks -> services.
 */

import { useCallback, useEffect, useState } from "react";
import { creatorService } from "@/services/creatorService";
import type { CreatorListQuery, CreatorProfile } from "@/lib/schemas";

type CreatorsState = {
  items: CreatorProfile[];
  meta: { page: number; pageSize: number; total: number } | null;
  loading: boolean;
  error: string | null;
};

export function useCreators(initialQuery: CreatorListQuery) {
  const [state, setState] = useState<CreatorsState>({
    items: [],
    meta: null,
    loading: false,
    error: null,
  });

  const load = useCallback(async (query: CreatorListQuery) => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const { data, meta } = await creatorService.listCreators(query);
      setState({ items: data, meta, loading: false, error: null });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to load creators";
      setState((s) => ({ ...s, loading: false, error: message }));
    }
  }, []);

  const setQuery = useCallback((query: CreatorListQuery) => {
    void load(query);
  }, [load]);

  useEffect(() => {
    const timer = setTimeout(() => void load(initialQuery), 0);
    return () => clearTimeout(timer);
  }, [load, initialQuery]);

  return {
    items: state.items,
    meta: state.meta,
    loading: state.loading,
    error: state.error,
    load,
    setQuery,
  } as const;
}