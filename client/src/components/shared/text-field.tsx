"use client";

import * as React from "react";
import type { LucideIcon } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

import { FieldMessage } from "./field-message";

export interface TextFieldProps extends React.ComponentProps<"input"> {
  label: string;
  icon?: LucideIcon;
  hint?: React.ReactNode;
  error?: string;
  trailing?: React.ReactNode;
}

export function TextField({
  label,
  icon: Icon,
  hint,
  error,
  trailing,
  id,
  className,
  ref,
  ...props
}: TextFieldProps) {
  const generatedId = React.useId();
  const fieldId = id ?? generatedId;
  const messageId = `${fieldId}-message`;

  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={fieldId} className="text-foreground/85">
        {label}
      </Label>

      <div className="relative">
        {Icon && (
          <Icon
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
          />
        )}

        <Input
          id={fieldId}
          ref={ref}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={hint || error ? messageId : undefined}
          className={cn(
            "h-11 rounded-xl bg-white/3",
            Icon && "pl-10",
            trailing && "pr-11",
            className,
          )}
          {...props}
        />

        {trailing && (
          <div className="absolute top-1/2 right-1.5 -translate-y-1/2">
            {trailing}
          </div>
        )}
      </div>

      <FieldMessage id={messageId} error={error} hint={hint} />
    </div>
  );
}
