import type { BookFilters } from "@/types/book";

/**
 * Keys are hierarchical so invalidation can be surgical or broad from the same
 * factory. After a status change, for example:
 *
 *   invalidateQueries({ queryKey: queryKeys.books.lists() })  // every filter combo
 *   invalidateQueries({ queryKey: queryKeys.books.stats() })  // the four tiles
 *
 * The intermediate `lists()` and `details()` levels exist for exactly that —
 * without them there is no way to invalidate all list variants at once.
 */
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
