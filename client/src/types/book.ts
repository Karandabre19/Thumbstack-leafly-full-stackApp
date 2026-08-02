/**
 * The canonical status list. Declared here rather than in constants.ts because
 * it defines the domain — `BookStatus` is derived from it, and the API's enum
 * must match it exactly (spec §5).
 */
export const BOOK_STATUSES = ["want-to-read", "reading", "completed"] as const;

export type BookStatus = (typeof BOOK_STATUSES)[number];

/**
 * `id`, not `_id`: the API serialises Mongo's `_id` to `id` via a toJSON
 * transform so nothing on the client is coupled to the driver's field names.
 * Dates arrive as ISO strings — JSON has no Date.
 */
export interface Book {
  id: string;
  title: string;
  author: string;
  coverUrl?: string;
  /** A PDF the reader attached. Absent means there is nothing to read here. */
  pdfUrl?: string;
  /** The reader's own note. Absent when they haven't written one. */
  notes?: string;
  tags: string[];
  status: BookStatus;
  createdAt: string;
  updatedAt: string;
}

/**
 * Server-side filters only. `view` (grid | list) is presentation state — it
 * lives in the URL but never reaches the API or the query key (spec §7.1).
 */
export interface BookFilters {
  status?: BookStatus;
  tag?: string;
  q?: string;
}

export interface BookListResponse {
  items: Book[];
  total: number;
}

export interface BookStats {
  total: number;
  reading: number;
  completed: number;
  wantToRead: number;
}
