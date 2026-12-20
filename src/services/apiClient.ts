// src/services/apiClient.ts -- the ONLY place that calls fetch
import type { ApiOk, ApiErr, Meta } from "@/lib/http";

export class ApiError extends Error {
  constructor(
    public code: string, message: string,
    public status: number, public fields?: Record<string, string[]>,
  ) { super(message); }
}

export async function api<T>(path: string, init: RequestInit = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 10_000);
  try {
    const res = await fetch(`/api${path}`, {
      ...init, signal: ctrl.signal, credentials: "include",
      headers: { "Content-Type": "application/json", ...init.headers },
    });

    const contentType = res.headers.get("content-type") ?? "";
    if (!contentType.includes("application/json")) {
      const text = await res.text();
      throw new ApiError(
        "NON_JSON",
        `Server returned non-JSON response (status ${res.status}): ${text.slice(0, 200)}`,
        res.status,
      );
    }

    const json = (await res.json()) as ApiOk<T> | ApiErr;
    if (!json.ok) throw new ApiError(json.error.code, json.error.message, res.status, json.error.fields);
    return { data: json.data, meta: json.meta as Meta | undefined };
  } finally {
    clearTimeout(timer);
  }
}