import { createApp } from "./app";
import { connectDatabase, disconnectDatabase } from "./config/db";
import { env } from "./config/env";

async function bootstrap(): Promise<void> {
  await connectDatabase();
  console.log("  ✓ MongoDB connected");

  const server = createApp().listen(env.PORT, () => {
    console.log(`  ✓ API listening on http://localhost:${env.PORT}`);
    console.log(`    environment: ${env.NODE_ENV}`);
  });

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
