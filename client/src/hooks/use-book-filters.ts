"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { SEARCH_DEBOUNCE_MS } from "@/lib/constants";
import { BOOK_STATUSES, type BookFilters, type BookStatus } from "@/types/book";

export type BookView = "grid" | "list";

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
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    },
    [pathname, router, searchParams],
  );

  const [searchDraft, setSearchDraft] = React.useState(q ?? "");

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
