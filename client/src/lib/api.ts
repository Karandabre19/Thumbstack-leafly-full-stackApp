import axios, { type AxiosError } from "axios";

import { ROUTES } from "@/lib/constants";

/** The one error shape the API returns for every failure (spec §6.1). */
interface ApiErrorBody {
  message?: string;
  errors?: Record<string, string>;
}

/**
 * Every rejection from `api` is an ApiError, so call sites never reach for
 * `axios.isAxiosError(e) && e.response?.data?.message ?? …`.
 *
 * `message` feeds toasts, `fieldErrors` feeds react-hook-form's setError, and
 * `status` drives the retry policy in query-client.ts.
 */
export class ApiError extends Error {
  readonly status?: number;
  readonly fieldErrors?: Record<string, string>;

  constructor(
    message: string,
    status?: number,
    fieldErrors?: Record<string, string>,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

/**
 * Same-origin by design: next.config.ts rewrites /api/* to Express, so the
 * session cookie rides along with no CORS config and no `withCredentials`
 * (spec §4.1).
 *
 * Browser-only — a relative baseURL has no meaning during SSR. Server
 * components that need data should call Express directly with an absolute URL.
 */
export const api = axios.create({
  baseURL: "/api",
  headers: { "Content-Type": "application/json" },
});

/** For auth endpoints a 401 is a legitimate answer, not a dead session. */
function isAuthEndpoint(url: string | undefined): boolean {
  if (!url) return false;
  return url.replace(/^\//, "").startsWith("auth/");
}

function toApiError(error: AxiosError<ApiErrorBody>): ApiError {
  const body = error.response?.data;

  const fallback =
    error.code === "ERR_NETWORK"
      ? "Can't reach the server. Is the API running?"
      : "Something went wrong. Please try again.";

  return new ApiError(
    body?.message ?? fallback,
    error.response?.status,
    body?.errors,
  );
}

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorBody>) => {
    /**
     * A 401 outside /auth means the session expired mid-visit. Hard-navigate
     * rather than router.push: a full load discards the query cache and lets
     * proxy.ts re-evaluate the route.
     *
     * The isAuthEndpoint guard is load-bearing. A wrong password also returns
     * 401 — redirecting on it would bounce the user to /login instead of
     * showing the error, making sign-in impossible.
     */
    if (
      error.response?.status === 401 &&
      typeof window !== "undefined" &&
      !isAuthEndpoint(error.config?.url)
    ) {
      const next = `${window.location.pathname}${window.location.search}`;
      window.location.assign(
        `${ROUTES.login}?next=${encodeURIComponent(next)}`,
      );
    }

    return Promise.reject(toApiError(error));
  },
);
