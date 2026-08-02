import type { CookieOptions, Response } from "express";

import { isProduction } from "./env";

/**
 * Must match SESSION_COOKIE_NAME in the web app (client/src/lib/constants.ts).
 * proxy.ts checks for this exact name; a mismatch means either a redirect loop
 * or no route protection at all.
 */
export const SESSION_COOKIE_NAME = "leafly_session";

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * - `httpOnly`  — JavaScript cannot read it, so XSS cannot exfiltrate the session.
 * - `sameSite: "lax"` — blocks cross-site POSTs while still allowing normal
 *   top-level navigation into the app.
 * - `secure` in production only — a secure cookie over plain http on localhost
 *   is silently dropped by the browser, which breaks local development.
 * - no `domain` — omitting it makes the cookie host-only, so it is never
 *   shared with sibling subdomains.
 */
const baseCookieOptions: CookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: isProduction,
  path: "/",
};

export function setSessionCookie(res: Response, token: string): void {
  res.cookie(SESSION_COOKIE_NAME, token, {
    ...baseCookieOptions,
    maxAge: SEVEN_DAYS_MS,
  });
}

/**
 * Clearing requires the same flags the cookie was set with — differ on any of
 * them and the browser keeps the original.
 */
export function clearSessionCookie(res: Response): void {
  res.clearCookie(SESSION_COOKIE_NAME, baseCookieOptions);
}
