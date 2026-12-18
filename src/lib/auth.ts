// src/lib/auth.ts -- demo auth: HMAC-signed httpOnly cookie (swap for Supabase Auth in Phase 2)
import { createHmac, timingSafeEqual } from "crypto";
import { HttpError } from "./http";
import type { Role } from "./schemas";

export const SESSION_COOKIE = "session";
export const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60;

const SECRET = (() => {
  const secret = process.env.SESSION_SECRET;
  if (secret) return secret;
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET must be set in production.");
  }
  console.warn(
    "[auth] SESSION_SECRET is not set — using the insecure development fallback secret.",
  );
  return "influzworld-insecure-dev-session-secret";
})();

const sign = (p: string) =>
  createHmac("sha256", SECRET).update(p).digest("base64url");

export type SessionUser = {
  id: string;
  role: Role;
  brandId?: string;
  exp: number;
};

export function makeSession(user: { id: string; role: Role; brandId?: string }) {
  const payload = Buffer.from(
    JSON.stringify({ ...user, exp: Date.now() + SESSION_TTL_SECONDS * 1000 }),
  ).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

type SessionCheck =
  | { ok: true; session: SessionUser }
  | { ok: false; reason: "missing" | "invalid" | "expired" };

function checkToken(token: string | undefined): SessionCheck {
  if (!token) return { ok: false, reason: "missing" };
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return { ok: false, reason: "invalid" };
  const good = Buffer.from(sign(payload));
  const got = Buffer.from(sig);
  if (good.length !== got.length || !timingSafeEqual(good, got)) {
    return { ok: false, reason: "invalid" };
  }
  try {
    const session = JSON.parse(
      Buffer.from(payload, "base64url").toString(),
    ) as SessionUser;
    if (!session?.id || !session?.role || typeof session.exp !== "number") {
      return { ok: false, reason: "invalid" };
    }
    if (session.exp < Date.now()) return { ok: false, reason: "expired" };
    return { ok: true, session };
  } catch {
    return { ok: false, reason: "invalid" };
  }
}

/** Verify a raw session token (cookie value) without a Request. */
export function verifySessionToken(token: string | undefined): SessionUser | null {
  const result = checkToken(token);
  return result.ok ? result.session : null;
}

function readCookie(req: Request, name: string): string | undefined {
  const header = req.headers.get("cookie");
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return undefined;
}

/** Read + verify the session cookie. Returns null when missing, invalid or expired. */
export function readSession(req: Request): SessionUser | null {
  const result = checkToken(readCookie(req, SESSION_COOKIE));
  return result.ok ? result.session : null;
}

/** Read + verify the session cookie, throwing 401 when it is not usable. */
export async function requireUser(req: Request): Promise<SessionUser> {
  const result = checkToken(readCookie(req, SESSION_COOKIE));
  if (!result.ok) {
    const message =
      result.reason === "missing"
        ? "Please log in"
        : result.reason === "expired"
          ? "Session expired"
          : "Invalid session";
    throw new HttpError(401, 401, message);
  }
  return result.session;
}

/** Read + verify the session cookie and check the role (403 on mismatch). */
export async function requireRole(req: Request, roles: string[]) {
  const user = await requireUser(req);
  if (!roles.includes(user.role)) throw new HttpError(403, 403, "Not allowed");
  return user;
}

export function sessionCookie(token: string) {
  return {
    name: SESSION_COOKIE,
    value: token,
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
    secure: process.env.NODE_ENV === "production",
  };
}

export function clearSessionCookie() {
  return { ...sessionCookie(""), maxAge: 0 };
}
