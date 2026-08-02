import type { RequestHandler } from "express";

import { clearSessionCookie, setSessionCookie } from "../../config/cookie";
import type { LoginInput, RegisterInput } from "../../schemas/auth.schema";
import { signAuthToken } from "../../utils/jwt";
import {
  authenticateUser,
  getUserById,
  registerUser,
  toPublicUser,
} from "./auth.service";

/**
 * Controllers parse HTTP and nothing else: read the (already validated) body,
 * call a service, set a cookie, choose a status. No Mongo, no bcrypt, no
 * branching on business rules.
 *
 * Express 5 forwards rejected promises to the error middleware natively, so
 * none of these need a try/catch or an async wrapper.
 */

/** The third generic types `req.body`, so no cast is needed below. */
export const register: RequestHandler<unknown, unknown, RegisterInput> = async (
  req,
  res,
) => {
  const user = await registerUser(req.body);

  setSessionCookie(res, signAuthToken(user.id));
  res.status(201).json(toPublicUser(user));
};

export const login: RequestHandler<unknown, unknown, LoginInput> = async (
  req,
  res,
) => {
  const user = await authenticateUser(req.body);

  setSessionCookie(res, signAuthToken(user.id));
  res.status(200).json(toPublicUser(user));
};

/**
 * Unconditionally clears the cookie and answers 204. Logging out while already
 * logged out is not an error, so this route sits outside requireAuth — an
 * expired session must still be able to clean itself up.
 */
export const logout: RequestHandler = (_req, res) => {
  clearSessionCookie(res);
  res.status(204).end();
};

export const me: RequestHandler = async (req, res) => {
  // requireAuth guarantees userId; the assertion documents that dependency.
  const user = await getUserById(req.userId as string);

  res.status(200).json(toPublicUser(user));
};
