export type LogLevel = "debug" | "info" | "warn" | "error";

export type LogMeta = Record<string, unknown>;

type ErrorReporter = (error: Error, context: LogMeta) => void;

const REDACTED_KEYS = new Set([
  "password",
  "token",
  "secret",
  "authorization",
  "cookie",
  "set-cookie",
  "apikey",
  "api_key",
  "session_secret",
]);

let customErrorReporter: ErrorReporter | null = null;

/**
 * Registers an external error-reporting sink (e.g. Sentry.captureException).
 */
export function registerErrorReporter(reporter: ErrorReporter | null) {
  customErrorReporter = reporter;
}

function redactMeta(input: LogMeta): LogMeta {
  const output: LogMeta = {};
  for (const [key, value] of Object.entries(input)) {
    if (REDACTED_KEYS.has(key.toLowerCase())) {
      output[key] = "[REDACTED]";
      continue;
    }
    if (value instanceof Error) {
      output[key] = {
        name: value.name,
        message: value.message,
        stack: value.stack,
      };
      continue;
    }
    output[key] = value;
  }
  return output;
}

function normalizeError(err: unknown): Error {
  if (err instanceof Error) return err;
  if (typeof err === "string") return new Error(err);
  return new Error("Unknown error");
}

function emit(level: LogLevel, message: string, meta?: LogMeta) {
  const payload = JSON.stringify({
    ts: new Date().toISOString(),
    level,
    message,
    env: process.env.NODE_ENV ?? "development",
    ...(meta ? { meta: redactMeta(meta) } : {}),
  });

  if (level === "error") {
    console.error(payload);
    return;
  }
  if (level === "warn") {
    console.warn(payload);
    return;
  }
  console.log(payload);
}

/**
 * Structured JSON logger for API routes, server actions, and background jobs.
 */
export const logger = {
  debug(message: string, meta?: LogMeta) {
    if (process.env.NODE_ENV === "production") return;
    emit("debug", message, meta);
  },
  info(message: string, meta?: LogMeta) {
    emit("info", message, meta);
  },
  warn(message: string, meta?: LogMeta) {
    emit("warn", message, meta);
  },
  error(message: string, error?: unknown, meta?: LogMeta) {
    const normalized = error !== undefined ? normalizeError(error) : undefined;
    emit("error", message, {
      ...meta,
      ...(normalized ? { error: normalized } : {}),
    });
    if (normalized && customErrorReporter) {
      customErrorReporter(normalized, { message, ...(meta ? redactMeta(meta) : {}) });
    }
  },
};

/**
 * Wraps an async server operation so unexpected failures are logged consistently and rethrown.
 */
export async function withErrorLogging<T>(
  operation: string,
  fn: () => Promise<T>,
  meta?: LogMeta
): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    logger.error(`${operation} failed`, err, meta);
    throw err;
  }
}
