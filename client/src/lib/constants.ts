import type { BookStatus } from "@/types/book";

export const APP_NAME = "Leafly";
export const APP_TAGLINE = "Your personal reading companion";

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

export const PROTECTED_PREFIXES = [ROUTES.dashboard, ROUTES.books] as const;

export const AUTH_ROUTES = [ROUTES.login, ROUTES.register] as const;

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

export const MAX_NOTES_LENGTH = 2000;

export const SEARCH_DEBOUNCE_MS = 300;

export const PDF_UPLOAD = {
  maxBytes: 20 * 1024 * 1024,
} as const;

export const COVER_UPLOAD = {
  maxBytes: 5 * 1024 * 1024,
  acceptedTypes: ["image/png", "image/jpeg", "image/webp"],
} as const;

export const isCloudinaryConfigured = Boolean(
  process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME &&
  process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET,
);
