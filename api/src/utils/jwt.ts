import jwt, { type SignOptions } from "jsonwebtoken";

import { env } from "../config/env";

/**
 * Single access token, no refresh rotation — a deliberate scope decision.
 * The user id travels in the standard `sub` claim rather than a custom field.
 */
export function signAuthToken(userId: string): string {
  return jwt.sign({}, env.JWT_SECRET, {
    subject: userId,
    expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
  });
}

/**
 * Returns the user id, or throws if the token is forged, expired, or malformed.
 *
 * This is the actual security boundary. The web app's proxy.ts only checks that
 * a cookie exists — it never validates a signature and does not hold the
 * secret, so every request is verified here regardless of what the proxy let
 * through.
 */
export function verifyAuthToken(token: string): string {
  const payload = jwt.verify(token, env.JWT_SECRET);

  // `verify` widens to string | JwtPayload; a token we signed always has a
  // string subject, but a token we did not sign might not.
  if (typeof payload === "string" || typeof payload.sub !== "string") {
    throw new Error("Token is missing a subject claim");
  }

  return payload.sub;
}
