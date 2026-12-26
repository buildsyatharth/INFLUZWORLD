export type RateLimitOptions = {
  /** Unique bucket prefix (e.g. "auth:login", "api:campaigns"). */
  namespace: string;
  /** Maximum requests allowed within the window. */
  limit: number;
  /** Rolling window duration in seconds. */
  windowSeconds: number;
};

export type RateLimitResult = {
  allowed: boolean;
  limit: number;
  remaining: number;
  /** Unix timestamp (ms) when the current window resets. */
  resetAt: number;
  /** Seconds the client should wait before retrying when blocked. */
  retryAfterSeconds: number;
  /** Backend that served this decision. */
  store: "upstash" | "memory";
};

type MemoryEntry = {
  count: number;
  resetAt: number;
};

const memoryStore = new Map<string, MemoryEntry>();
const MAX_MEMORY_ENTRIES = 5_000;

/**
 * Extracts the best-effort client IP from standard proxy headers on Vercel/Next.js.
 */
export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "unknown";
}

/**
 * Drops expired buckets so the in-memory fallback stays bounded in long-lived dev processes.
 */
function pruneMemoryStore(now: number) {
  if (memoryStore.size < MAX_MEMORY_ENTRIES) return;
  for (const [key, entry] of memoryStore) {
    if (entry.resetAt <= now) {
      memoryStore.delete(key);
    }
  }
}

function checkMemoryRateLimit(
  key: string,
  options: RateLimitOptions
): RateLimitResult {
  const now = Date.now();
  pruneMemoryStore(now);

  const windowMs = options.windowSeconds * 1000;
  const existing = memoryStore.get(key);

  if (!existing || existing.resetAt <= now) {
    const resetAt = now + windowMs;
    memoryStore.set(key, { count: 1, resetAt });
    return {
      allowed: true,
      limit: options.limit,
      remaining: Math.max(0, options.limit - 1),
      resetAt,
      retryAfterSeconds: 0,
      store: "memory",
    };
  }

  existing.count += 1;
  const remaining = Math.max(0, options.limit - existing.count);
  const allowed = existing.count <= options.limit;
  const retryAfterSeconds = allowed
    ? 0
    : Math.max(1, Math.ceil((existing.resetAt - now) / 1000));

  return {
    allowed,
    limit: options.limit,
    remaining,
    resetAt: existing.resetAt,
    retryAfterSeconds,
    store: "memory",
  };
}

/**
 * Executes a fixed-window INCR + EXPIRE pipeline against Upstash Redis REST API.
 */
async function checkUpstashRateLimit(
  key: string,
  options: RateLimitOptions,
  url: string,
  token: string
): Promise<RateLimitResult> {
  const endpoint = `${url.replace(/\/$/, "")}/pipeline`;
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify([
      ["INCR", key],
      ["EXPIRE", key, options.windowSeconds, "NX"],
      ["PTTL", key],
    ]),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Upstash rate limit error: ${response.status}`);
  }

  const payload = (await response.json()) as Array<{ result?: number }>;
  const count = Number(payload[0]?.result ?? 1);
  const pttl = Number(payload[2]?.result ?? options.windowSeconds * 1000);
  const effectiveTtl = pttl > 0 ? pttl : options.windowSeconds * 1000;
  const now = Date.now();
  const resetAt = now + effectiveTtl;
  const allowed = count <= options.limit;

  return {
    allowed,
    limit: options.limit,
    remaining: Math.max(0, options.limit - count),
    resetAt,
    retryAfterSeconds: allowed ? 0 : Math.max(1, Math.ceil(effectiveTtl / 1000)),
    store: "upstash",
  };
}

/**
 * Checks a request against Upstash Redis (when configured via env) or falls back to
 * an in-memory fixed window for local development and single-instance environments.
 */
export async function checkRateLimit(
  identifier: string,
  options: RateLimitOptions
): Promise<RateLimitResult> {
  const key = `iw:rl:${options.namespace}:${identifier}`;
  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL;
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (upstashUrl && upstashToken) {
    try {
      return await checkUpstashRateLimit(key, options, upstashUrl, upstashToken);
    } catch {
      return checkMemoryRateLimit(key, options);
    }
  }

  return checkMemoryRateLimit(key, options);
}

/**
 * Converts a RateLimitResult into standard HTTP headers for API route responses.
 */
export function rateLimitHeaders(result: RateLimitResult): Record<string, string> {
  const headers: Record<string, string> = {
    "X-RateLimit-Limit": String(result.limit),
    "X-RateLimit-Remaining": String(result.remaining),
    "X-RateLimit-Reset": String(Math.ceil(result.resetAt / 1000)),
  };
  if (!result.allowed) {
    headers["Retry-After"] = String(result.retryAfterSeconds);
  }
  return headers;
}
