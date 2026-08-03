import type { BookFilters } from "@/types/book";

export const queryKeys = {
  auth: {
    all: ["auth"] as const,
    me: () => [...queryKeys.auth.all, "me"] as const,
  },
  books: {
    all: ["books"] as const,
    lists: () => [...queryKeys.books.all, "list"] as const,
    list: (filters: BookFilters) =>
      [...queryKeys.books.lists(), filters] as const,
    details: () => [...queryKeys.books.all, "detail"] as const,
    detail: (id: string) => [...queryKeys.books.details(), id] as const,
    stats: () => [...queryKeys.books.all, "stats"] as const,
    tags: () => [...queryKeys.books.all, "tags"] as const,
  },
} as const;
