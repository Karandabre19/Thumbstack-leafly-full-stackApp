"use client";

import { AnimatePresence, motion } from "motion/react";

import { cn } from "@/lib/utils";

/**
 * The single line beneath a form control: an error if there is one, otherwise
 * the hint. Shared by TextField and by controls that can't use it — the terms
 * checkbox isn't a text input but needs identical error behaviour.
 *
 * `role="alert"` is applied only to errors, so a screen reader announces a
 * validation failure without also announcing every static hint on the page.
 */
export function FieldMessage({
  id,
  error,
  hint,
}: {
  id: string;
  error?: string;
  hint?: React.ReactNode;
}) {
  return (
    // No reserved height: an empty slot under all six fields would pad the
    // form with dead space. Keyed so swapping hint→error animates as a
    // replacement rather than a mutation.
    <AnimatePresence mode="wait" initial={false}>
      {(error || hint) && (
        <motion.p
          key={error ? "error" : "hint"}
          id={id}
          role={error ? "alert" : undefined}
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.16, ease: "easeOut" }}
          className={cn(
            "flex items-center gap-1.5 text-xs",
            error ? "text-destructive" : "text-muted-foreground",
          )}
        >
          {error ?? hint}
        </motion.p>
      )}
    </AnimatePresence>
  );
}
