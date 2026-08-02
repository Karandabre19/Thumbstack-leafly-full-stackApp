import mongoose from "mongoose";

import { env } from "./env";

/**
 * Awaited before the server starts listening, so the process never accepts a
 * request it cannot serve.
 */
export async function connectDatabase(): Promise<void> {
  // Rejects queries containing fields absent from the schema instead of
  // silently matching nothing — a typo in a filter should be loud.
  mongoose.set("strictQuery", true);

  await mongoose.connect(env.DATABASE_URL, {
    // Fail fast on boot rather than hanging for the 30s default while a
    // developer wonders whether the server is starting.
    serverSelectionTimeoutMS: 10_000,
  });
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
}
