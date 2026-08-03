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

export const logout: RequestHandler = (_req, res) => {
  clearSessionCookie(res);
  res.status(204).end();
};

export const me: RequestHandler = async (req, res) => {
  // requireAuth guarantees userId; the assertion documents that dependency.
  const user = await getUserById(req.userId as string);

  res.status(200).json(toPublicUser(user));
};
