/**
 * The only error type controllers and services throw deliberately.
 *
 * Express 5 propagates rejected promises from handlers to the error middleware
 * on its own, so throwing is enough — there is no async wrapper utility here
 * and none is needed.
 */
export class AppError extends Error {
  readonly status: number;
  /** Present only for 400s; becomes the `errors` object in the response. */
  readonly fieldErrors?: Record<string, string>;

  constructor(
    status: number,
    message: string,
    fieldErrors?: Record<string, string>,
  ) {
    super(message);
    this.name = "AppError";
    this.status = status;
    this.fieldErrors = fieldErrors;
    Error.captureStackTrace?.(this, AppError);
  }
}
