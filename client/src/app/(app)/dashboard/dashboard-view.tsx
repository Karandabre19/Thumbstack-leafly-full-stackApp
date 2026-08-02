"use client";

import { Plus } from "lucide-react";

import { BooksGrid } from "@/components/books/books-grid";
import { FiltersBar } from "@/components/books/filters-bar";
import { StatTiles } from "@/components/books/stat-tiles";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { useBookFilters } from "@/hooks/use-book-filters";
import { useBooks, useBookStats, useBookTags } from "@/hooks/use-books";
import { ROUTES } from "@/lib/constants";

/**
 * Laid out as the desktop mockup draws it: stats, then filters, then the full
 * library.
 *
 * Filters come from the shared `useBookFilters` hook, so they live in the URL
 * and behave identically to /books — the same `?status=reading` link works on
 * either screen.
 */
export function DashboardView() {
  const { filters, view, hasActiveFilters, clearFilters } = useBookFilters();
  const stats = useBookStats();
  const books = useBooks(filters);
  const { data: tags = [] } = useBookTags();

  const items = books.data?.items ?? [];

  return (
    <div className="flex flex-col gap-6 lg:gap-8">
      <PageHeader
        title="Dashboard"
        description="Track your reading journey and manage your collection."
        action={
          <ButtonLink
            href={ROUTES.newBook}
            className="h-11 w-full rounded-xl sm:w-auto"
          >
            <Plus />
            Add Book
          </ButtonLink>
        }
      />

      <StatTiles stats={stats.data} isPending={stats.isPending} />

      <FiltersBar tags={tags} />

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-medium">Your Books</h2>

        <BooksGrid
          books={items}
          view={view}
          isPending={books.isPending}
          isError={books.isError}
          onRetry={() => void books.refetch()}
          // Tells the empty state whether this is a fresh library or a filter
          // that matched nothing — two different messages and actions.
          filtered={hasActiveFilters}
          emptyAction={
            hasActiveFilters ? (
              <Button variant="outline" onClick={clearFilters}>
                Clear filters
              </Button>
            ) : (
              <ButtonLink href={ROUTES.newBook}>
                <Plus />
                Add your first book
              </ButtonLink>
            )
          }
        />
      </section>
    </div>
  );
}
