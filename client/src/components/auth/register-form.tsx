"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Mail, User } from "lucide-react";
import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";

import { FieldMessage } from "@/components/shared/field-message";
import { PasswordField } from "@/components/shared/password-field";
import { SubmitButton } from "@/components/shared/submit-button";
import { TextField } from "@/components/shared/text-field";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useRegister } from "@/hooks/use-auth";
import { ROUTES } from "@/lib/constants";
import { applyServerFieldErrors } from "@/lib/form-errors";
import {
  PASSWORD_MIN_LENGTH,
  registerSchema,
  type RegisterValues,
} from "@/lib/schemas/auth";
import { cn } from "@/lib/utils";

export function RegisterForm() {
  const router = useRouter();
  const createAccount = useRegister();

  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      acceptTerms: false,
    },
  });

  // Drives the live hint under the password field — the mockup's green tick.
  //
  // useWatch, not watch(): `watch()` returns a fresh function each render, so
  // React Compiler bails out of memoizing this entire component. useWatch is a
  // real hook and subscribes to one field, so only this value re-renders.
  const password = useWatch({ control, name: "password" });
  const meetsLength = password.length >= PASSWORD_MIN_LENGTH;

  async function onSubmit(values: RegisterValues) {
    try {
      await createAccount.mutateAsync(values);
      router.replace(ROUTES.dashboard);
    } catch (error) {
      // A duplicate email comes back as 409 with { email: "Already in use" },
      // which lands under the email input rather than in a toast.
      applyServerFieldErrors(error, setError, ["name", "email", "password"]);
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col gap-4"
    >
      <TextField
        label="Full Name"
        icon={User}
        autoComplete="name"
        placeholder="Enter your full name"
        error={errors.name?.message}
        {...register("name")}
      />

      <TextField
        label="Email Address"
        icon={Mail}
        type="email"
        autoComplete="email"
        placeholder="Enter your email"
        error={errors.email?.message}
        {...register("email")}
      />

      <PasswordField
        label="Password"
        autoComplete="new-password"
        placeholder="Create a password"
        error={errors.password?.message}
        hint={
          <span
            className={cn(
              "flex items-center gap-1.5 transition-colors",
              meetsLength && "text-status-completed",
            )}
          >
            <CheckCircle2 className="size-3.5" />
            At least {PASSWORD_MIN_LENGTH} characters
          </span>
        }
        {...register("password")}
      />

      <PasswordField
        label="Confirm Password"
        autoComplete="new-password"
        placeholder="Confirm your password"
        error={errors.confirmPassword?.message}
        {...register("confirmPassword")}
      />

      <Controller
        control={control}
        name="acceptTerms"
        render={({ field }) => (
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2.5">
              <Checkbox
                id="acceptTerms"
                checked={field.value}
                onCheckedChange={field.onChange}
                onBlur={field.onBlur}
                aria-invalid={Boolean(errors.acceptTerms) || undefined}
                aria-describedby={
                  errors.acceptTerms ? "acceptTerms-message" : undefined
                }
              />
              {/*
                The mockup links "Terms of Service" and "Privacy Policy", but
                neither page exists — the same dead-link defect as the cut
                Profile nav item. Emphasised text keeps the meaning without
                promising a destination that 404s.
              */}
              <Label htmlFor="acceptTerms" className="text-sm font-normal">
                <span className="text-muted-foreground">
                  I agree to the{" "}
                  <span className="text-foreground">Terms of Service</span> and{" "}
                  <span className="text-foreground">Privacy Policy</span>
                </span>
              </Label>
            </div>

            <FieldMessage
              id="acceptTerms-message"
              error={errors.acceptTerms?.message}
            />
          </div>
        )}
      />

      <SubmitButton
        pending={isSubmitting}
        pendingLabel="Creating account…"
        className="mt-2"
      >
        Create Account
      </SubmitButton>
    </form>
  );
}
