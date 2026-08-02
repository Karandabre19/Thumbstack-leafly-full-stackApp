import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Validates the `?next=` parameter that proxy.ts writes when it bounces a
 * signed-out visitor to /login.
 *
 * Anything that isn't a plain same-origin path is discarded. Browsers read
 * `//evil.com` and `/\evil.com` as protocol-relative URLs, so passing either
 * through to a post-login redirect would turn sign-in into an open redirect.
 *
 * This ships alongside proxy.ts rather than with the login form on purpose:
 * the guard belongs with the code that creates the parameter, not with a
 * caller that might forget it exists.
 */
export function safeNextPath(
  value: string | null | undefined,
  fallback: string,
): string {
  if (!value || !value.startsWith("/")) return fallback;
  if (value.startsWith("//") || value.startsWith("/\\")) return fallback;
  return value;
}
