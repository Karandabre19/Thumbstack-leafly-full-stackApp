"use client";

import * as React from "react";
import { Eye, EyeOff, Lock } from "lucide-react";

import { Button } from "@/components/ui/button";

import { TextField, type TextFieldProps } from "./text-field";

/**
 * A TextField that can reveal its own value.
 *
 * The toggle is a real `<button type="button">` — inside a form, a button
 * without an explicit type defaults to `submit`, so revealing the password
 * would submit the form instead. It stays in the tab order because reaching it
 * by keyboard is the whole point of the control, and `aria-pressed` tells a
 * screen reader which state it is in.
 */
export function PasswordField({
  ref,
  ...props
}: Omit<TextFieldProps, "type" | "trailing" | "icon">) {
  const [visible, setVisible] = React.useState(false);

  return (
    <TextField
      ref={ref}
      type={visible ? "text" : "password"}
      icon={Lock}
      trailing={
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          onClick={() => setVisible((current) => !current)}
          // The icon stays 32px so it sits comfortably inside the field, but
          // the pseudo-element widens the hit area to 44px for touch without
          // changing anything visually.
          className="relative size-8 text-muted-foreground after:absolute after:-inset-1.5 hover:text-foreground"
        >
          {visible ? <EyeOff /> : <Eye />}
        </Button>
      }
      {...props}
    />
  );
}
