import type { RequestHandler } from "express";

import { parseOrThrow } from "../../middleware/validate";
import {
  listBooksQuerySchema,
  type CreateBookInput,
  type UpdateBookInput,
} from "../../schemas/book.schema";
import {
  createBook,
  deleteBook,
  getBook,
  getBookStats,
  listBookTags,
  listBooks,
  toPublicBook,
  updateBook,
} from "./books.service";

export const list: RequestHandler = async (req, res) => {
  const query = parseOrThrow(listBooksQuerySchema, req.query);

  res.status(200).json(await listBooks(req.userId as string, query));
};

export const create: RequestHandler<unknown, unknown, CreateBookInput> = async (
  req,
  res,
) => {
  const book = await createBook(req.userId as string, req.body);

  res.status(201).json(toPublicBook(book));
};

export const detail: RequestHandler<{ id: string }> = async (req, res) => {
  const book = await getBook(req.userId as string, req.params.id);

  res.status(200).json(toPublicBook(book));
};

export const update: RequestHandler<
  { id: string },
  unknown,
  UpdateBookInput
> = async (req, res) => {
  const book = await updateBook(req.userId as string, req.params.id, req.body);

  res.status(200).json(toPublicBook(book));
};

export const remove: RequestHandler<{ id: string }> = async (req, res) => {
  await deleteBook(req.userId as string, req.params.id);

  res.status(204).end();
};

export const stats: RequestHandler = async (req, res) => {
  res.status(200).json(await getBookStats(req.userId as string));
};

export const tags: RequestHandler = async (req, res) => {
  res.status(200).json(await listBookTags(req.userId as string));
};
