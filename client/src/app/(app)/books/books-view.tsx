"use client";

import { Plus } from "lucide-react";

import { BooksGrid } from "@/components/books/books-grid";
import { FiltersBar } from "@/components/books/filters-bar";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { useBookFilters } from "@/hooks/use-book-filters";
import { useBooks, useBookTags } from "@/hooks/use-books";
import { ROUTES } from "@/lib/constants";

export function BooksView() {
  const { filters, view, hasActiveFilters, clearFilters } = useBookFilters();
  const books = useBooks(filters);
  const { data: tags = [] } = useBookTags();

  const items = books.data?.items ?? [];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="My Books"
        description={
          books.data
            ? `${books.data.total} ${books.data.total === 1 ? "book" : "books"} in your library`
            : "Every book in your library, filtered how you like it."
        }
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

      <FiltersBar tags={tags} />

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
    </div>
  );
}
