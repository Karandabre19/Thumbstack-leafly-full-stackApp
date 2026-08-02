import { z } from "zod";

import { MAX_NOTES_LENGTH, MAX_TAGS_PER_BOOK } from "@/lib/constants";
import { BOOK_STATUSES } from "@/types/book";

/**
 * FORM schema. Close to the API's wire schema but not the same object, and
 * deliberately not shared: the two drift for real reasons (the form carries UI
 * concerns, the wire schema carries none), and a shared package would enforce
 * a similarity that does not exist.
 */
export const bookFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(200, "Title must be under 200 characters"),
  author: z
    .string()
    .trim()
    .min(1, "Author is required")
    .max(120, "Author must be under 120 characters"),
  // "" means "clear the cover" and is passed through to the API as-is.
  coverUrl: z
    .union([z.url("Enter a valid image URL"), z.literal("")])
    .optional(),
  pdfUrl: z
    .union([z.url("Enter a valid PDF URL"), z.literal("")])
    .optional(),
  // "" means "clear the note" and is passed through to the API as-is.
  notes: z
    .string()
    .trim()
    .max(MAX_NOTES_LENGTH, `Notes must be under ${MAX_NOTES_LENGTH} characters`)
    .optional(),
  tags: z
    .array(z.string())
    .max(MAX_TAGS_PER_BOOK, `Up to ${MAX_TAGS_PER_BOOK} tags`),
  status: z.enum(BOOK_STATUSES),
});

export type BookFormValues = z.infer<typeof bookFormSchema>;
