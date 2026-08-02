import "dotenv/config";
import { z } from "zod";

/**
 * Validated once, at import time. A missing or malformed variable kills the
 * process at boot rather than surfacing as a confusing runtime failure on the
 * first request that happens to need it.
 */
const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  // 32 chars is the floor for an HMAC secret worth having. Anything shorter is
  // brute-forceable and should not silently pass.
  JWT_SECRET: z.string().min(32, "JWT_SECRET must be at least 32 characters"),
  JWT_EXPIRES_IN: z.string().default("7d"),
  CLIENT_URL: z.url().default("http://localhost:3000"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("\n  Invalid environment configuration:\n");
  for (const issue of parsed.error.issues) {
    console.error(`    ${issue.path.join(".")}: ${issue.message}`);
  }
  console.error("\n  See api/.env.example for the expected shape.\n");
  process.exit(1);
}

export const env = parsed.data;

export const isProduction = env.NODE_ENV === "production";
export const isTest = env.NODE_ENV === "test";
