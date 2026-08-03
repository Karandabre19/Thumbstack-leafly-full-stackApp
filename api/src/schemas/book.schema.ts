import { z } from "zod";

import {
  BOOK_STATUSES,
  MAX_NOTES_LENGTH,
  MAX_TAGS_PER_BOOK,
} from "../models/Book";

const MAX_TAG_LENGTH = 30;

const tagsField = z
  .array(z.string())
  .transform((values) => {
    const seen = new Set<string>();
    const unique: string[] = [];

    for (const raw of values) {
      const tag = raw.trim().replace(/\s+/g, " ");
      if (!tag) continue;

      const key = tag.toLowerCase();
      if (seen.has(key)) continue;

      seen.add(key);
      unique.push(tag);
    }

    return unique;
  })
  .pipe(
    z
      .array(
        z
          .string()
          .max(MAX_TAG_LENGTH, `Tags must be under ${MAX_TAG_LENGTH} characters`),
      )
      .max(MAX_TAGS_PER_BOOK, `A book can have at most ${MAX_TAGS_PER_BOOK} tags`),
  );

const coverUrlField = z.union([z.url("Enter a valid image URL"), z.literal("")]);

const pdfUrlField = z.union([z.url("Enter a valid PDF URL"), z.literal("")]);

const titleField = z
  .string()
  .trim()
  .min(1, "Title is required")
  .max(200, "Title must be under 200 characters");

const authorField = z
  .string()
  .trim()
  .min(1, "Author is required")
  .max(120, "Author must be under 120 characters");

const notesField = z
  .string()
  .trim()
  .max(MAX_NOTES_LENGTH, `Notes must be under ${MAX_NOTES_LENGTH} characters`);

const statusField = z.enum(BOOK_STATUSES);

export const createBookSchema = z.object({
  title: titleField,
  author: authorField,
  coverUrl: coverUrlField.optional(),
  pdfUrl: pdfUrlField.optional(),
  notes: notesField.optional(),
  tags: tagsField.optional().default([]),
  status: statusField.default("want-to-read"),
});

export const updateBookSchema = z
  .object({
    title: titleField.optional(),
    author: authorField.optional(),
    coverUrl: coverUrlField.optional(),
    pdfUrl: pdfUrlField.optional(),
    notes: notesField.optional(),
    tags: tagsField.optional(),
    status: statusField.optional(),
  })
  .refine((values) => Object.keys(values).length > 0, {
    message: "Provide at least one field to update",
  });

export const listBooksQuerySchema = z.object({
  status: statusField.optional(),
  tag: z.string().trim().min(1).optional(),
  q: z.string().trim().min(1).optional(),
});

export type CreateBookInput = z.infer<typeof createBookSchema>;
export type UpdateBookInput = z.infer<typeof updateBookSchema>;
export type ListBooksQuery = z.infer<typeof listBooksQuerySchema>;
