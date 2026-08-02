"use client";

import { ArrowRight, BookOpen, Plus } from "lucide-react";

import { BooksGrid } from "@/components/books/books-grid";
import { StatTiles } from "@/components/books/stat-tiles";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { ButtonLink } from "@/components/ui/button-link";
import { useBooks, useBookStats } from "@/hooks/use-books";
import { ROUTES } from "@/lib/constants";

const PREVIEW_COUNT = 4;

/**
 * Stats, a "Currently reading" shelf, and a recent-additions preview.
 *
 * The full library with search and filters lives at /books — the desktop
 * mockup put both on one screen while also linking to "My Books", which would
 * have made them the same page.
 *
 * One books request, not two: the API returns the whole shelf (there is no
 * pagination), so "currently reading" is derived here rather than refetched
 * with a status filter.
 */
export function DashboardView() {
  const stats = useBookStats();
  const books = useBooks({});

  const all = books.data?.items ?? [];
  const reading = all.filter((book) => book.status === "reading");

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

      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-medium">Currently reading</h2>
          {reading.length > PREVIEW_COUNT && (
            <ButtonLink
              href={`${ROUTES.books}?status=reading`}
              variant="ghost"
              size="sm"
            >
              View all
              <ArrowRight />
            </ButtonLink>
          )}
        </div>

        {!books.isPending && reading.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="Nothing on the go"
            description="Set a book's status to Reading and it will appear here."
            action={
              <ButtonLink href={ROUTES.books} variant="outline">
                Browse your library
              </ButtonLink>
            }
          />
        ) : (
          <BooksGrid
            books={reading.slice(0, PREVIEW_COUNT)}
            isPending={books.isPending}
            isError={books.isError}
            onRetry={() => void books.refetch()}
          />
        )}
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-medium">Recently added</h2>
          <ButtonLink href={ROUTES.books} variant="ghost" size="sm">
            View all
            <ArrowRight />
          </ButtonLink>
        </div>

        <BooksGrid
          books={all.slice(0, PREVIEW_COUNT)}
          isPending={books.isPending}
          isError={books.isError}
          onRetry={() => void books.refetch()}
          emptyAction={
            <ButtonLink href={ROUTES.newBook}>
              <Plus />
              Add your first book
            </ButtonLink>
          }
        />
      </section>
    </div>
  );
}
