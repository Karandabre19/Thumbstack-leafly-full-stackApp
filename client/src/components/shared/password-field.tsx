"use client";

import * as React from "react";
import { Eye, EyeOff, Lock } from "lucide-react";

import { Button } from "@/components/ui/button";

import { TextField, type TextFieldProps } from "./text-field";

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
          className="relative size-8 text-muted-foreground after:absolute after:-inset-1.5 hover:text-foreground"
        >
          {visible ? <EyeOff /> : <Eye />}
        </Button>
      }
      {...props}
    />
  );
}
