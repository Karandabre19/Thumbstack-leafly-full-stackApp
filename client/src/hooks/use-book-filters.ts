"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { SEARCH_DEBOUNCE_MS } from "@/lib/constants";
import { BOOK_STATUSES, type BookFilters, type BookStatus } from "@/types/book";

export type BookView = "grid" | "list";

/**
 * Filters live in the URL, so state survives refresh, the back button, and
 * link sharing. This hook is the only place that reads or writes them.
 *
 * `view` is presentation-only: kept in the URL so a shared link preserves the
 * layout, but deliberately excluded from `filters` so it never reaches the API
 * or the query key.
 */
export function useBookFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const rawStatus = searchParams.get("status");
  const status = BOOK_STATUSES.includes(rawStatus as BookStatus)
    ? (rawStatus as BookStatus)
    : undefined;

  const tag = searchParams.get("tag") ?? undefined;
  const q = searchParams.get("q") ?? undefined;
  const view: BookView = searchParams.get("view") === "list" ? "list" : "grid";

  /**
   * Keys are omitted rather than set to undefined. React Query hashes the key
   * with JSON.stringify, and an absent key and an undefined one must not
   * produce two cache entries for the same request.
   */
  const filters = React.useMemo<BookFilters>(() => {
    const next: BookFilters = {};
    if (status) next.status = status;
    if (tag) next.tag = tag;
    if (q) next.q = q;
    return next;
  }, [status, tag, q]);

  const setParams = React.useCallback(
    (updates: Record<string, string | undefined>) => {
      const params = new URLSearchParams(searchParams.toString());

      for (const [key, value] of Object.entries(updates)) {
        if (value) params.set(key, value);
        else params.delete(key);
      }

      const query = params.toString();
      // replace, not push: typing a search term should not stack twenty
      // history entries the user has to back out of one at a time.
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    },
    [pathname, router, searchParams],
  );

  /**
   * The input stays responsive while the URL — and therefore the query key —
   * only updates once typing pauses.
   */
  const [searchDraft, setSearchDraft] = React.useState(q ?? "");

  /**
   * The draft has to follow the URL when it changes from outside the input —
   * Clear Filters, the back button, a shared link.
   *
   * Adjusted during render rather than in an effect: React re-runs this
   * component immediately with the new state before touching the DOM, so
   * there is no extra commit and no flash of the stale value. Doing it in an
   * effect would render once with the old draft, then again with the new one.
   */
  const [lastQ, setLastQ] = React.useState(q);
  if (q !== lastQ) {
    setLastQ(q);
    setSearchDraft(q ?? "");
  }

  React.useEffect(() => {
    const current = q ?? "";
    if (searchDraft === current) return;

    const timer = setTimeout(
      () => setParams({ q: searchDraft || undefined }),
      SEARCH_DEBOUNCE_MS,
    );
    return () => clearTimeout(timer);
  }, [searchDraft, q, setParams]);

  const hasActiveFilters = Boolean(status || tag || q);

  return {
    filters,
    status,
    tag,
    q,
    view,
    searchDraft,
    hasActiveFilters,
    setSearchDraft,
    setStatus: (value?: BookStatus) => setParams({ status: value }),
    setTag: (value?: string) => setParams({ tag: value }),
    setView: (value: BookView) =>
      setParams({ view: value === "grid" ? undefined : value }),
    clearFilters: () =>
      setParams({ status: undefined, tag: undefined, q: undefined }),
  };
}
