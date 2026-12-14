// src/lib/auth.ts -- demo auth: HMAC-signed httpOnly cookie (swap for Supabase Auth in Phase 2)
import { createHmac, timingSafeEqual } from "crypto";
import { HttpError } from "./http";

const SECRET = process.env.SESSION_SECRET!;
const sign = (p: string) => createHmac("sha256", SECRET).update(p).digest("base64url");

export function makeSession(user: { id: string; role: string; brandId?: string }) {
  const payload = Buffer.from(JSON.stringify({ ...user, exp: Date.now() + 7 * 864e5 }))
    .toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export async function requireRole(req: Request, roles: string[]) {
  const raw = /session=([^;]+)/.exec(req.headers.get("cookie") ?? "")?.[1];
  if (!raw) throw new HttpError(401, 401, "Please log in");
  const [payload, sig] = raw.split(".");
  const good = Buffer.from(sign(payload));
  const got = Buffer.from(sig ?? "");
  if (good.length !== got.length || !timingSafeEqual(good, got))
    throw new HttpError(401, 401, "Invalid session");
  const user = JSON.parse(Buffer.from(payload, "base64url").toString());
  if (user.exp < Date.now()) throw new HttpError(401, 401, "Session expired");
  if (!roles.includes(user.role)) throw new HttpError(403, 403, "Not allowed");
  return user as { id: string; role: string; brandId?: string };
}