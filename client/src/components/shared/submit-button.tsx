"use client";

import { ArrowRight, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Full-width primary submit with a loading state.
 *
 * Disabled only while pending — never while the form is invalid. A greyed-out
 * button gives no reason for being greyed out; letting the submit through and
 * surfacing field errors tells the user exactly what to fix.
 */
export function SubmitButton({
  pending,
  pendingLabel,
  children,
  className,
}: {
  pending: boolean;
  pendingLabel: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Button
      type="submit"
      size="lg"
      disabled={pending}
      aria-busy={pending}
      className={cn("h-11 w-full rounded-xl text-sm font-semibold", className)}
    >
      {pending ? (
        <>
          <Loader2 className="animate-spin" />
          {pendingLabel}
        </>
      ) : (
        <>
          {children}
          <ArrowRight />
        </>
      )}
    </Button>
  );
}
