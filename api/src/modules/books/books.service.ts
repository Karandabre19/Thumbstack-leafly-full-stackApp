// Mongoose 9 renamed FilterQuery to QueryFilter.
import { isValidObjectId, Types, type QueryFilter, type UpdateQuery } from "mongoose";

import { Book, type BookAttrs, type BookDocument, type BookStatus } from "../../models/Book";
import type {
  CreateBookInput,
  ListBooksQuery,
  UpdateBookInput,
} from "../../schemas/book.schema";
import { AppError } from "../../utils/AppError";

export interface PublicBook {
  id: string;
  title: string;
  author: string;
  coverUrl?: string;
  pdfUrl?: string;
  notes?: string;
  tags: string[];
  status: BookStatus;
  createdAt: string;
  updatedAt: string;
}

export interface BookStats {
  total: number;
  reading: number;
  completed: number;
  wantToRead: number;
}

export function toPublicBook(book: BookDocument): PublicBook {
  return {
    id: book.id,
    title: book.title,
    author: book.author,
    // Omitted rather than sent as null — the client type has these optional.
    ...(book.coverUrl ? { coverUrl: book.coverUrl } : {}),
    ...(book.pdfUrl ? { pdfUrl: book.pdfUrl } : {}),
    ...(book.notes ? { notes: book.notes } : {}),
    tags: book.tags,
    status: book.status,
    createdAt: book.createdAt.toISOString(),
    updatedAt: book.updatedAt.toISOString(),
  };
}

function bookNotFound(): AppError {
  return new AppError(404, "Book not found");
}

function assertValidId(bookId: string): void {
  if (!isValidObjectId(bookId)) throw bookNotFound();
}

function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildListFilter(
  userId: string,
  query: ListBooksQuery,
): QueryFilter<BookAttrs> {
  const filter: QueryFilter<BookAttrs> = { userId };

  if (query.status) filter.status = query.status;
  if (query.tag) filter.tags = query.tag;

  if (query.q) {
    const pattern = new RegExp(escapeRegex(query.q), "i");
    filter.$or = [{ title: pattern }, { author: pattern }];
  }

  return filter;
}

export async function listBooks(
  userId: string,
  query: ListBooksQuery,
): Promise<{ items: PublicBook[]; total: number }> {
  const books = await Book.find(buildListFilter(userId, query)).sort({
    createdAt: -1,
  });

  return { items: books.map(toPublicBook), total: books.length };
}

export async function createBook(
  userId: string,
  input: CreateBookInput,
): Promise<BookDocument> {
  const book = new Book({ ...input, userId: new Types.ObjectId(userId) });
  await book.save();
  return book;
}

export async function getBook(
  userId: string,
  bookId: string,
): Promise<BookDocument> {
  assertValidId(bookId);

  const book = await Book.findOne({ _id: bookId, userId });
  if (!book) throw bookNotFound();

  return book;
}

export async function updateBook(
  userId: string,
  bookId: string,
  input: UpdateBookInput,
): Promise<BookDocument> {
  assertValidId(bookId);

  const { coverUrl, pdfUrl, notes, ...rest } = input;
  const update: UpdateQuery<BookAttrs> = { $set: { ...rest } };

  for (const [field, value] of Object.entries({ coverUrl, pdfUrl, notes })) {
    if (value === undefined) continue;

    if (value === "") {
      update.$unset = { ...update.$unset, [field]: "" };
    } else {
      update.$set = { ...update.$set, [field]: value };
    }
  }

  const book = await Book.findOneAndUpdate({ _id: bookId, userId }, update, {
    new: true,
    // Mongoose skips schema validators on updates unless asked.
    runValidators: true,
  });

  if (!book) throw bookNotFound();

  return book;
}

export async function deleteBook(userId: string, bookId: string): Promise<void> {
  assertValidId(bookId);

  const deleted = await Book.findOneAndDelete({ _id: bookId, userId });
  if (!deleted) throw bookNotFound();
}

export async function getBookStats(userId: string): Promise<BookStats> {
  const rows = await Book.aggregate<{ _id: BookStatus; count: number }>([
    { $match: { userId: new Types.ObjectId(userId) } },
    { $group: { _id: "$status", count: { $sum: 1 } } },
  ]);

  const counts: Record<BookStatus, number> = {
    "want-to-read": 0,
    reading: 0,
    completed: 0,
  };

  let total = 0;
  for (const row of rows) {
    counts[row._id] = row.count;
    total += row.count;
  }

  return {
    total,
    reading: counts.reading,
    completed: counts.completed,
    wantToRead: counts["want-to-read"],
  };
}

export async function listBookTags(userId: string): Promise<string[]> {
  const tags = await Book.distinct("tags", { userId });

  return tags.sort((a, b) => a.localeCompare(b));
}
