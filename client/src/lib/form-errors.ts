import type { UseFormSetError } from "react-hook-form";
import { toast } from "sonner";

import { ApiError } from "@/lib/api";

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
