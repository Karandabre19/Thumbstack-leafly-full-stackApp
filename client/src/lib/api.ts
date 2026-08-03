import axios, { type AxiosError } from "axios";

import { ROUTES } from "@/lib/constants";

interface ApiErrorBody {
  message?: string;
  errors?: Record<string, string>;
}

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

export const api = axios.create({
  baseURL: "/api",
  headers: { "Content-Type": "application/json" },
});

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
