import compression from "compression";
import cookieParser from "cookie-parser";
import cors from "cors";
import express, { type Express } from "express";
import helmet from "helmet";
import mongoose from "mongoose";
import morgan from "morgan";

import { env, isProduction, isTest } from "./config/env";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler";
import { authRouter } from "./modules/auth/auth.routes";
import { booksRouter } from "./modules/books/books.routes";

export function createApp(): Express {
  const app = express();

  // Order matters throughout. Security headers first, so they are attached even
  // to responses produced by middleware further down.
  app.use(helmet());

  /**
   * In normal use the browser never reaches Express directly — Next rewrites
   * /api/* to this origin, which makes the session cookie same-origin and
   * removes CORS from the picture entirely.
   *
   * This config exists for hitting the API directly during development and
   * testing. `credentials: true` with a single explicit origin, never a
   * wildcard: `*` and credentials are mutually exclusive in the spec, and
   * reflecting arbitrary origins would defeat the SameSite protection.
   */
  app.use(cors({ origin: env.CLIENT_URL, credentials: true }));

  app.use(compression());

  if (!isTest) {
    app.use(morgan(isProduction ? "combined" : "dev"));
  }

  // Body parsing before the routes that read it. The limit is deliberate:
  // cover images go browser → Cloudinary directly, so no request to this API
  // has any business being large.
  app.use(express.json({ limit: "100kb" }));
  app.use(express.urlencoded({ extended: true, limit: "100kb" }));

  // Must precede any route or middleware that reads req.cookies — requireAuth
  // depends on it.
  app.use(cookieParser());

  /**
   * Behind a reverse proxy in production, `secure` cookies are dropped unless
   * Express trusts X-Forwarded-Proto.
   */
  if (isProduction) app.set("trust proxy", 1);

  app.get("/api/health", (_req, res) => {
    // 1 === connected. Reported rather than asserted, so the check stays
    // useful when Mongo is the thing that is down.
    const dbConnected = mongoose.connection.readyState === 1;

    res.status(dbConnected ? 200 : 503).json({
      status: dbConnected ? "ok" : "degraded",
      database: dbConnected ? "connected" : "disconnected",
      uptime: Math.round(process.uptime()),
    });
  });

  app.use("/api/auth", authRouter);
  app.use("/api/books", booksRouter);

  // Both must come last, and in this order: unmatched routes become an
  // AppError, which the error handler then formats like everything else.
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
