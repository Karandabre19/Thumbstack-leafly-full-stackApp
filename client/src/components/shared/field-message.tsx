"use client";

import { AnimatePresence, motion } from "motion/react";

import { cn } from "@/lib/utils";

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
