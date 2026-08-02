import { z } from "zod";

/**
 * WIRE schemas — what the API accepts over HTTP.
 *
 * Deliberately not shared with the web app's form schemas. Those carry
 * `confirmPassword` and `acceptTerms`, neither of which exists here. Same
 * names, genuinely different shapes; extracting a common package would enforce
 * a similarity that does not exist.
 */

/**
 * Trim and lowercase *before* validating the format, so " Ada@Example.com "
 * is accepted and stored as "ada@example.com" rather than rejected for the
 * surrounding whitespace.
 *
 * The User model also declares `lowercase: true, trim: true`, which is not
 * redundant — the two normalise different things. The model normalises
 * documents on write, whichever code path creates them; this normalises the
 * *input*, which is what login's `findOne({ email })` filter is built from.
 * Without it, signing in as "Ada@Example.com" would query for a value that
 * does not match the stored one.
 */
const email = z
  .string()
  .trim()
  .transform((value) => value.toLowerCase())
  .pipe(z.email("Enter a valid email address"));

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(60, "Name must be under 60 characters"),
  email,
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    // bcrypt truncates at 72 bytes; anything longer is a false sense of
    // strength, so reject it rather than silently ignore the remainder.
    .max(72, "Password must be under 72 characters"),
});

export const loginSchema = z.object({
  email,
  // No length rule on sign-in: that requirement belongs to registration, and
  // telling someone their existing password is "too short" is nonsense.
  password: z.string().min(1, "Password is required"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
