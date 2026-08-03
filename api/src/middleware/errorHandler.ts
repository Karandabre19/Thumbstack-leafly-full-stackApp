import type { ErrorRequestHandler, RequestHandler } from "express";

import { isTest } from "../config/env";
import { AppError } from "../utils/AppError";

const DUPLICATE_KEY = 11000;

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: number }).code === DUPLICATE_KEY
  );
}

export const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(new AppError(404, `Cannot ${req.method} ${req.originalUrl}`));
};

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof AppError) {
    res.status(error.status).json({
      message: error.message,
      ...(error.fieldErrors ? { errors: error.fieldErrors } : {}),
    });
    return;
  }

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
