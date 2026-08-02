import type { ErrorRequestHandler, RequestHandler } from "express";

import { isTest } from "../config/env";
import { AppError } from "../utils/AppError";

/** Mongo's duplicate-key error code. */
const DUPLICATE_KEY = 11000;

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: number }).code === DUPLICATE_KEY
  );
}

/** Anything that reached the end of the stack without matching a route. */
export const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(new AppError(404, `Cannot ${req.method} ${req.originalUrl}`));
};

/**
 * The single place any failure becomes a response body, so the client has
 * exactly one shape to branch on:
 *
 *   { "message": "Human readable", "errors": { "email": "Already in use" } }
 *
 * `errors` appears only on 400s.
 */
export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof AppError) {
    res.status(error.status).json({
      message: error.message,
      ...(error.fieldErrors ? { errors: error.fieldErrors } : {}),
    });
    return;
  }

  /**
   * Registering a taken email. Handled here rather than pre-checked in the
   * service on purpose: a `findOne` before `save` is a race — two simultaneous
   * signups both see "available" and one still fails. The unique index is the
   * only authoritative answer, so we let it decide and translate its error.
   */
  if (isDuplicateKeyError(error)) {
    res.status(409).json({
      message: "That email is already registered",
      errors: { email: "Already in use" },
    });
    return;
  }

  // Genuinely unexpected: log the detail, return none of it.
  if (!isTest) console.error("[unhandled]", error);

  res.status(500).json({ message: "Something went wrong. Please try again." });
};
