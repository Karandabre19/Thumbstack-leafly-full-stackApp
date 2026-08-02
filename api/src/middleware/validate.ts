import type { RequestHandler } from "express";
import type { ZodType } from "zod";

import { AppError } from "../utils/AppError";

/**
 * Parses `value`, or throws the 400 defined by the error contract.
 *
 * Only the first issue per field is kept: the client renders one message under
 * each input, and three stacked complaints about the same field is noise.
 */
export function parseOrThrow<T>(schema: ZodType<T>, value: unknown): T {
  const result = schema.safeParse(value);

  if (!result.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of result.error.issues) {
      const field = issue.path.join(".") || "form";
      fieldErrors[field] ??= issue.message;
    }
    throw new AppError(400, "Please check the highlighted fields", fieldErrors);
  }

  return result.data;
}

/**
 * Replaces `req.body` with the validated result, so controllers receive
 * coerced, trimmed, typed data and never re-check anything.
 *
 * There is deliberately no `validateQuery` counterpart: Express 5 defines
 * `req.query` as a getter-only property, so assigning to it throws. Query
 * schemas are parsed in the controller with `parseOrThrow` instead — same
 * validation, same error shape, no reassignment.
 */
export function validateBody<T>(schema: ZodType<T>): RequestHandler {
  return (req, _res, next) => {
    req.body = parseOrThrow(schema, req.body);
    next();
  };
}
