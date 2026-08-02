"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Mail } from "lucide-react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";

import { PasswordField } from "@/components/shared/password-field";
import { SubmitButton } from "@/components/shared/submit-button";
import { TextField } from "@/components/shared/text-field";
import { useLogin } from "@/hooks/use-auth";
import { applyServerFieldErrors } from "@/lib/form-errors";
import { loginSchema, type LoginValues } from "@/lib/schemas/auth";

export function LoginForm({ redirectTo }: { redirectTo: string }) {
  const router = useRouter();
  const login = useLogin();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: LoginValues) {
    try {
      await login.mutateAsync(values);
      // replace, not push: the login page should not sit in the back stack
      // once the session exists, or Back lands on a screen proxy.ts bounces.
      router.replace(redirectTo);
    } catch (error) {
      applyServerFieldErrors(error, setError, ["email", "password"]);
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col gap-4"
    >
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
        autoComplete="current-password"
        placeholder="Enter your password"
        error={errors.password?.message}
        {...register("password")}
      />

      <SubmitButton
        pending={isSubmitting}
        pendingLabel="Signing in…"
        className="mt-2"
      >
        Sign In
      </SubmitButton>
    </form>
  );
}
