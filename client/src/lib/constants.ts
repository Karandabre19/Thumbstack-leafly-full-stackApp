import type { BookStatus } from "@/types/book";

export const APP_NAME = "Leafly";
export const APP_TAGLINE = "Your personal reading companion";

/**
 * Must match the cookie name Express sets. proxy.ts checks only that this
 * cookie exists; Express verifies the signature (spec §4.2).
 */
export const SESSION_COOKIE_NAME = "leafly_session";

export const ROUTES = {
  home: "/",
  login: "/login",
  register: "/register",
  dashboard: "/dashboard",
  books: "/books",
  newBook: "/books/new",
  book: (id: string) => `/books/${id}`,
  editBook: (id: string) => `/books/${id}/edit`,
} as const;

/** Signed-out visitors are redirected away from these prefixes. */
export const PROTECTED_PREFIXES = [ROUTES.dashboard, ROUTES.books] as const;

/** Signed-in visitors are redirected away from these. */
export const AUTH_ROUTES = [ROUTES.login, ROUTES.register] as const;

/**
 * Class strings are spelled out in full deliberately. Tailwind's scanner reads
 * source text, so an interpolated `bg-status-${status}` would compile to
 * nothing at all. See the --color-status-* tokens in globals.css.
 */
export const STATUS_META: Record<
  BookStatus,
  { label: string; chip: string; dot: string }
> = {
  "want-to-read": {
    label: "Want to Read",
    chip: "border-status-want/25 bg-status-want/12 text-status-want",
    dot: "bg-status-want",
  },
  reading: {
    label: "Reading",
    chip: "border-status-reading/25 bg-status-reading/12 text-status-reading",
    dot: "bg-status-reading",
  },
  completed: {
    label: "Completed",
    chip: "border-status-completed/25 bg-status-completed/12 text-status-completed",
    dot: "bg-status-completed",
  },
};

export const MAX_TAGS_PER_BOOK = 8;

/** Must match the API's cap, or the client accepts what the server rejects. */
export const MAX_NOTES_LENGTH = 2000;

/** Search is debounced before it reaches the URL, not before it reaches state. */
export const SEARCH_DEBOUNCE_MS = 300;

export const PDF_UPLOAD = {
  maxBytes: 20 * 1024 * 1024,
} as const;

export const COVER_UPLOAD = {
  maxBytes: 5 * 1024 * 1024,
  acceptedTypes: ["image/png", "image/jpeg", "image/webp"],
} as const;

/**
 * Cloudinary is tier 1 of the cover seam (spec §7.3). This flag is the only
 * place in the codebase that branches on its configuration — CoverInput falls
 * back to pasting a URL when it is false, so the app works end to end for a
 * reviewer who never creates a Cloudinary account.
 */
export const isCloudinaryConfigured = Boolean(
  process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME &&
  process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET,
);
