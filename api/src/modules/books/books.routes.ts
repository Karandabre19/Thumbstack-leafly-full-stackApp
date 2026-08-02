import { Router } from "express";

import { requireAuth } from "../../middleware/requireAuth";
import { validateBody } from "../../middleware/validate";
import { createBookSchema, updateBookSchema } from "../../schemas/book.schema";
import {
  create,
  detail,
  list,
  remove,
  stats,
  tags,
  update,
} from "./books.controller";

export const booksRouter = Router();

// Applies to every route below — there is no public book endpoint.
booksRouter.use(requireAuth);

/**
 * `/stats` and `/tags` MUST be declared before `/:id`.
 *
 * Express matches in order, so with `/:id` first the literal path `/stats`
 * binds as `id = "stats"`, and the request dies as a CastError instead of
 * reaching the aggregation.
 */
booksRouter.get("/stats", stats);
booksRouter.get("/tags", tags);

booksRouter.get("/", list);
booksRouter.post("/", validateBody(createBookSchema), create);

booksRouter.get("/:id", detail);
booksRouter.patch("/:id", validateBody(updateBookSchema), update);
booksRouter.delete("/:id", remove);
