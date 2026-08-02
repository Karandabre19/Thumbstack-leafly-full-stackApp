import type { RequestHandler } from "express";

import { SESSION_COOKIE_NAME } from "../config/cookie";
import { AppError } from "../utils/AppError";
import { verifyAuthToken } from "../utils/jwt";

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      /** Set by requireAuth; present on every protected route. */
      userId?: string;
    }
  }
}

/**
 * The security boundary. Verifies the JWT signature on every request.
 *
 * The web app's proxy.ts only checks that a cookie *exists* — it is a UX guard
 * that prevents a flash of protected content and holds no secret. A forged or
 * expired cookie sails past it and dies here.
 */
export const requireAuth: RequestHandler = (req, _res, next) => {
  const token = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;

  if (!token) {
    throw new AppError(401, "You need to sign in to continue");
  }

  try {
    req.userId = verifyAuthToken(token);
  } catch {
    // Deliberately opaque: whether the token was expired, malformed, or signed
    // with the wrong key is not the caller's business.
    throw new AppError(401, "Your session has expired. Please sign in again.");
  }

  next();
};
