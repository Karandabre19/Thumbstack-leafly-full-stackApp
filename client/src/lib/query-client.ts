import { isServer, QueryClient } from "@tanstack/react-query";

import { ApiError } from "@/lib/api";

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Long enough that navigating back to a list doesn't refetch it,
        // short enough that a second tab isn't stale for long.
        staleTime: 60_000,
        gcTime: 5 * 60_000,
        // The dataset is one person's bookshelf; refetching on every focus is
        // noise, not freshness.
        refetchOnWindowFocus: false,
        retry: (failureCount, error) => {
          // A 4xx won't fix itself — retrying a 401 or 404 only delays the
          // error the user needs to see. 5xx and network faults get two tries.
          if (error instanceof ApiError && error.status && error.status < 500) {
            return false;
          }
          return failureCount < 2;
        },
      },
      mutations: {
        // Mutations are not idempotent here; a silent retry could duplicate
        // a book. Failures surface as toasts instead.
        retry: false,
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined;

/**
 * One client for the browser's lifetime, and a throwaway per server render so
 * no request can ever observe another user's cache.
 */
export function getQueryClient(): QueryClient {
  if (isServer) return makeQueryClient();
  return (browserQueryClient ??= makeQueryClient());
}
