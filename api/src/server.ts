import { createApp } from "./app";
import { connectDatabase, disconnectDatabase } from "./config/db";
import { env } from "./config/env";

async function bootstrap(): Promise<void> {
  // Connect first. Listening before the database is reachable means accepting
  // requests the process cannot serve.
  await connectDatabase();
  console.log("  ✓ MongoDB connected");

  const server = createApp().listen(env.PORT, () => {
    console.log(`  ✓ API listening on http://localhost:${env.PORT}`);
    console.log(`    environment: ${env.NODE_ENV}`);
  });

  /**
   * Finish in-flight requests before exiting, then release the Mongo
   * connection — otherwise a redeploy can drop responses mid-flight.
   */
  const shutdown = (signal: string) => {
    console.log(`\n  ${signal} received, shutting down…`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

bootstrap().catch((error: unknown) => {
  console.error("  ✗ Failed to start:", error);
  process.exit(1);
});
