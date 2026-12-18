// src/lib/session.ts -- server-side session reader shared by the dashboard guard and page
import { cache } from "react";
import { cookies } from "next/headers";
import { io } from "next/cache";
import { SESSION_COOKIE, verifySessionToken, type SessionUser } from "./auth";

export { dashboardRoleFor } from "./roles";

/** Cached per request so the layout and the page verify the cookie only once. */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  // Opt into request-time rendering: the session must never be prerendered.
  await io();
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  return verifySessionToken(token);
});
