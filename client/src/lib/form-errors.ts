import type { UseFormSetError } from "react-hook-form";
import { toast } from "sonner";

import { ApiError } from "@/lib/api";

/**
 * Puts server-side validation failures under the inputs they belong to, so a
 * 409 on email lands beneath the email field instead of in a toast the user has
 * to translate back into an action.
 *
 * Field names match between the API's wire schemas and the forms, so no mapping
 * table is needed. `knownFields` is the guard against that assumption drifting:
 * anything the form does not own falls through to a toast rather than being
 * handed to setError, which would silently swallow it.
 */
export function applyServerFieldErrors<T extends Record<string, unknown>>(
  error: unknown,
  setError: UseFormSetError<T>,
  knownFields: readonly (keyof T & string)[],
): void {
  if (!(error instanceof ApiError)) {
    toast.error("Something went wrong. Please try again.");
    return;
  }

  const matched = Object.entries(error.fieldErrors ?? {}).filter(([field]) =>
    knownFields.includes(field as keyof T & string),
  );

  for (const [field, message] of matched) {
    setError(field as never, { message });
  }

  // No field matched, so nothing on screen would explain the failure.
  if (matched.length === 0) toast.error(error.message);
}
