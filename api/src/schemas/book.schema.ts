import { z } from "zod";

import {
  BOOK_STATUSES,
  MAX_NOTES_LENGTH,
  MAX_TAGS_PER_BOOK,
} from "../models/Book";

const MAX_TAG_LENGTH = 30;

/**
 * Tags are stored **as typed**, not lowercased. Normalising `Self Help` to
 * `self help` would render that way in every badge, which is worse than the
 * drift it prevents. Case drift is instead avoided at the input: the tag field
 * autocompletes from GET /api/books/tags.
 *
 * What we do normalise: surrounding whitespace, runs of internal whitespace,
 * empty entries, and duplicates *within one book* — compared case-insensitively
 * so `Fiction` and `fiction` cannot both land on the same record.
 */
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

/**
 * An empty string is meaningful on update — it is how the client clears a
 * cover — so it is accepted here and translated to a `$unset` in the service.
 */
const coverUrlField = z.union([z.url("Enter a valid image URL"), z.literal("")]);

/** Same "" -> clear convention as the cover. */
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

/**
 * Like coverUrl, an empty string is meaningful: it is how the client clears an
 * existing note, and the service turns it into a `$unset`.
 */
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

/**
 * Deliberately NOT `createBookSchema.partial()`.
 *
 * `.partial()` only makes keys optional — it does not strip `.default()`. A
 * derived update schema therefore parses `{ status }` into
 * `{ status, tags: [] }`, and the resulting `$set` wipes every tag on the book.
 * Silent data loss on an ordinary edit.
 *
 * Composing from the same field definitions keeps create and update in sync
 * without inheriting create's defaults. Absent means absent here.
 */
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

/**
 * Query strings are always strings, so nothing here coerces. `view` is
 * deliberately absent: it is presentation state the client keeps in the URL
 * and never sends.
 */
export const listBooksQuerySchema = z.object({
  status: statusField.optional(),
  tag: z.string().trim().min(1).optional(),
  q: z.string().trim().min(1).optional(),
});

export type CreateBookInput = z.infer<typeof createBookSchema>;
export type UpdateBookInput = z.infer<typeof updateBookSchema>;
export type ListBooksQuery = z.infer<typeof listBooksQuerySchema>;
