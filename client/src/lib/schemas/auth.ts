import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export type LoginValues = z.infer<typeof loginSchema>;

export const PASSWORD_MIN_LENGTH = 8;

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters")
      .max(60, "Name must be under 60 characters"),
    email: z.email("Enter a valid email address"),
    password: z
      .string()
      .min(PASSWORD_MIN_LENGTH, `At least ${PASSWORD_MIN_LENGTH} characters`)
      .max(72, "Password must be under 72 characters"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
    acceptTerms: z.boolean(),
  })
  .refine((values) => values.acceptTerms, {
    message: "Please accept the terms to continue",
    path: ["acceptTerms"],
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Passwords do not match",
    // Anchor the error to the field the user must fix, not the form root.
    path: ["confirmPassword"],
  });

export type RegisterValues = z.infer<typeof registerSchema>;
