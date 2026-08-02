import { z } from "zod";

/**
 * These are FORM schemas, not wire schemas — they carry `confirmPassword` and
 * `acceptTerms`, neither of which the API ever sees. That difference is why
 * there is no shared schema package (spec §4.4).
 */

export const loginSchema = z.object({
  email: z.email("Enter a valid email address"),
  // No length rule on sign-in: the requirement belongs to registration, and
  // telling someone their existing password is "too short" is nonsense.
  password: z.string().min(1, "Password is required"),
});

export type LoginValues = z.infer<typeof loginSchema>;

export const PASSWORD_MIN_LENGTH = 8;

export const registerSchema = z
  .object({
    // 2–60 mirrors the User model in spec §5, so the client and the database
    // agree on what a valid name is.
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters")
      .max(60, "Name must be under 60 characters"),
    email: z.email("Enter a valid email address"),
    password: z
      .string()
      .min(PASSWORD_MIN_LENGTH, `At least ${PASSWORD_MIN_LENGTH} characters`)
      // bcrypt silently truncates at 72 bytes, so anything longer gives a false
      // sense of strength. Reject it rather than quietly ignore it.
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
