"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryKey,
} from "@tanstack/react-query";
import { toast } from "sonner";

import { api, ApiError } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import type {
  Book,
  BookFilters,
  BookListResponse,
  BookStats,
} from "@/types/book";

/** What a create/update request body looks like. Never includes `id`. */
export type BookInput = Pick<Book, "title" | "author" | "status"> &
  Partial<Pick<Book, "coverUrl" | "pdfUrl" | "notes" | "tags">>;

async function fetchBooks(filters: BookFilters): Promise<BookListResponse> {
  // Undefined params are dropped by axios, so an unset filter never reaches
  // the server as `?status=undefined`.
  const { data } = await api.get<BookListResponse>("/books", {
    params: filters,
  });
  return data;
}

export function useBooks(filters: BookFilters) {
  return useQuery({
    queryKey: queryKeys.books.list(filters),
    queryFn: () => fetchBooks(filters),
  });
}

export function useBook(id: string) {
  return useQuery({
    queryKey: queryKeys.books.detail(id),
    queryFn: async () => {
      const { data } = await api.get<Book>(`/books/${id}`);
      return data;
    },
    enabled: Boolean(id),
  });
}

export function useBookStats() {
  return useQuery({
    queryKey: queryKeys.books.stats(),
    queryFn: async () => {
      const { data } = await api.get<BookStats>("/books/stats");
      return data;
    },
  });
}

export function useBookTags() {
  return useQuery({
    queryKey: queryKeys.books.tags(),
    queryFn: async () => {
      const { data } = await api.get<string[]>("/books/tags");
      return data;
    },
  });
}

/**
 * Everything a write can invalidate. Lists are keyed by filter, so every
 * combination has to be reached through the shared `lists()` prefix; stats and
 * tags are derived from the same rows and go stale on any change.
 */
function useInvalidateBooks() {
  const queryClient = useQueryClient();

  return () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.books.lists() });
    void queryClient.invalidateQueries({ queryKey: queryKeys.books.stats() });
    void queryClient.invalidateQueries({ queryKey: queryKeys.books.tags() });
  };
}

export function useCreateBook() {
  const queryClient = useQueryClient();
  const invalidate = useInvalidateBooks();

  return useMutation({
    mutationFn: async (input: BookInput) => {
      const { data } = await api.post<Book>("/books", input);
      return data;
    },
    onSuccess: (book) => {
      // The detail page can render straight from the create response.
      queryClient.setQueryData(queryKeys.books.detail(book.id), book);
      toast.success(`"${book.title}" added to your library`);
    },
    onError: (error: ApiError) => toast.error(error.message),
    onSettled: invalidate,
  });
}

/**
 * Optimistic, because the status dropdown on every card is the app's
 * highest-traffic interaction and waiting on a round trip makes it feel like a
 * form over a database.
 */
export function useUpdateBook() {
  const queryClient = useQueryClient();
  const invalidate = useInvalidateBooks();

  return useMutation({
    mutationFn: async ({
      id,
      input,
    }: {
      id: string;
      input: Partial<BookInput>;
    }) => {
      const { data } = await api.patch<Book>(`/books/${id}`, input);
      return data;
    },

    onMutate: async ({ id, input }) => {
      // Stop in-flight refetches from landing after the patch and undoing it.
      await queryClient.cancelQueries({ queryKey: queryKeys.books.all });

      const previousLists = queryClient.getQueriesData<BookListResponse>({
        queryKey: queryKeys.books.lists(),
      });
      const previousDetail = queryClient.getQueryData<Book>(
        queryKeys.books.detail(id),
      );

      queryClient.setQueriesData<BookListResponse>(
        { queryKey: queryKeys.books.lists() },
        (current) =>
          current
            ? {
                ...current,
                items: current.items.map((book) =>
                  book.id === id ? { ...book, ...input } : book,
                ),
              }
            : current,
      );

      if (previousDetail) {
        queryClient.setQueryData<Book>(queryKeys.books.detail(id), {
          ...previousDetail,
          ...input,
        });
      }

      return { previousLists, previousDetail, id };
    },

    onError: (error: ApiError, _variables, context) => {
      // Put every snapshot back exactly as it was.
      context?.previousLists.forEach(
        ([key, value]: [QueryKey, BookListResponse | undefined]) => {
          queryClient.setQueryData(key, value);
        },
      );
      if (context?.previousDetail) {
        queryClient.setQueryData(
          queryKeys.books.detail(context.id),
          context.previousDetail,
        );
      }
      toast.error(error.message);
    },

    onSettled: invalidate,
  });
}

/**
 * Optimistic removal behind a confirm dialog. Deliberately no undo — undo needs
 * a restore endpoint that does not exist, and a toast promising something it
 * cannot deliver is worse than asking first.
 */
export function useDeleteBook() {
  const queryClient = useQueryClient();
  const invalidate = useInvalidateBooks();

  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/books/${id}`);
      return id;
    },

    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.books.lists() });

      const previousLists = queryClient.getQueriesData<BookListResponse>({
        queryKey: queryKeys.books.lists(),
      });

      queryClient.setQueriesData<BookListResponse>(
        { queryKey: queryKeys.books.lists() },
        (current) =>
          current
            ? {
                items: current.items.filter((book) => book.id !== id),
                total: Math.max(0, current.total - 1),
              }
            : current,
      );

      return { previousLists };
    },

    onSuccess: (id) => {
      queryClient.removeQueries({ queryKey: queryKeys.books.detail(id) });
      toast.success("Book removed");
    },

    onError: (error: ApiError, _id, context) => {
      context?.previousLists.forEach(
        ([key, value]: [QueryKey, BookListResponse | undefined]) => {
          queryClient.setQueryData(key, value);
        },
      );
      toast.error(error.message);
    },

    onSettled: invalidate,
  });
}
