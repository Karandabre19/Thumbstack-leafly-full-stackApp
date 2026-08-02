import { NextResponse, type NextRequest } from "next/server";

import {
  AUTH_ROUTES,
  PROTECTED_PREFIXES,
  ROUTES,
  SESSION_COOKIE_NAME,
} from "@/lib/constants";

/**
 * Next 16 deprecated `middleware` in favour of `proxy`. The export must be
 * named `proxy`, and the runtime is Node.js and not configurable.
 *
 * This is a UX guard, not a security boundary. It checks only that the session
 * cookie EXISTS — it never verifies the signature, and the web app never holds
 * the JWT secret. Express re-verifies every request it receives, so a forged
 * cookie gets past this file and dies at the API (spec §4.2).
 *
 * What it buys us: no flash of protected content, and signed-in users never
 * land on the login screen.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const hasSession = request.cookies.has(SESSION_COOKIE_NAME);

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  if (isProtected && !hasSession) {
    const url = request.nextUrl.clone();
    url.pathname = ROUTES.login;
    // Drop any inherited query before setting our own, so filters on the
    // original URL don't leak into the login page's params.
    url.search = "";
    url.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(url);
  }

  if (hasSession && AUTH_ROUTES.some((route) => pathname === route)) {
    const url = request.nextUrl.clone();
    url.pathname = ROUTES.dashboard;
    url.search = "";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  /**
   * Without a negative matcher `proxy` runs on every request, including
   * static assets — which would block CSS, JS and images from loading.
   *
   * `api` is excluded because next.config.ts rewrites it straight through to
   * Express; there is nothing here for it to decide.
   */
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|txt|xml|webmanifest)$).*)",
  ],
};
