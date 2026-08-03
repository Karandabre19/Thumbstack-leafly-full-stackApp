import type { RequestHandler } from "express";

import { SESSION_COOKIE_NAME } from "../config/cookie";
import { AppError } from "../utils/AppError";
import { verifyAuthToken } from "../utils/jwt";

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

export const requireAuth: RequestHandler = (req, _res, next) => {
  const token = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;

  if (!token) {
    throw new AppError(401, "You need to sign in to continue");
  }

  try {
    req.userId = verifyAuthToken(token);
  } catch {
    throw new AppError(401, "Your session has expired. Please sign in again.");
  }

  next();
};
