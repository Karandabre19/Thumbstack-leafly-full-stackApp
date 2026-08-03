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

  app.use(helmet());

  app.use(cors({ origin: env.CLIENT_URL, credentials: true }));

  app.use(compression());

  if (!isTest) {
    app.use(morgan(isProduction ? "combined" : "dev"));
  }

  app.use(express.json({ limit: "100kb" }));
  app.use(express.urlencoded({ extended: true, limit: "100kb" }));

  app.use(cookieParser());

  if (isProduction) app.set("trust proxy", 1);

  app.get("/api/health", (_req, res) => {
    const dbConnected = mongoose.connection.readyState === 1;

    res.status(dbConnected ? 200 : 503).json({
      status: dbConnected ? "ok" : "degraded",
      database: dbConnected ? "connected" : "disconnected",
      uptime: Math.round(process.uptime()),
    });
  });

  app.use("/api/auth", authRouter);
  app.use("/api/books", booksRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
