import jwt, { type SignOptions } from "jsonwebtoken";

import { env } from "../config/env";

export function signAuthToken(userId: string): string {
  return jwt.sign({}, env.JWT_SECRET, {
    subject: userId,
    expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
  });
}

export function verifyAuthToken(token: string): string {
  const payload = jwt.verify(token, env.JWT_SECRET);

  if (typeof payload === "string" || typeof payload.sub !== "string") {
    throw new Error("Token is missing a subject claim");
  }

  return payload.sub;
}
