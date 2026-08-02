"use client";

import * as React from "react";
import { BookOpen, SearchX, TriangleAlert } from "lucide-react";

import { BookCard } from "@/components/books/book-card";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useDeleteBook } from "@/hooks/use-books";
import type { BookView } from "@/hooks/use-book-filters";
import { cn } from "@/lib/utils";
import type { Book } from "@/types/book";

/**
 * One column on phones, where cards render horizontally (spec §9.1), then a
 * true grid from `sm` up once they flip to cover-on-top.
 */
const GRID_CLASS =
  "grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";

/**
 * Skeletons mirror the real card's dimensions rather than being generic bars,
 * so the layout does not jump when data arrives.
 */
function BooksGridSkeleton({ view }: { view: BookView }) {
  const count = 8;

  if (view === "list") {
    return (
      <div className="flex flex-col gap-3">
        {Array.from({ length: count }).map((_, i) => (
          <div
            key={i}
            className="flex gap-3.5 rounded-2xl border border-border bg-card p-3.5"
          >
            <Skeleton className="h-28 w-20 shrink-0 rounded-lg" />
            <div className="flex-1 space-y-2 py-1">
              <Skeleton className="h-4 w-3/5" />
              <Skeleton className="h-3 w-2/5" />
              <Skeleton className="h-6 w-24 rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={GRID_CLASS}>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="flex gap-3.5 rounded-2xl border border-border bg-card p-3.5 sm:block"
        >
          <Skeleton className="h-28 w-20 shrink-0 rounded-lg sm:mb-3.5 sm:aspect-3/4 sm:h-auto sm:w-full" />
          <div className="flex-1 space-y-2 sm:space-y-0">
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="mt-2 h-3 w-2/5" />
            <Skeleton className="mt-3 h-8 w-24 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Layout for a collection plus the four states every list surface ships.
 *
 * It never decides *why* it is empty — "no books yet" and "no matches" are
 * different messages with different actions, and only the caller knows which
 * applies. It also never calls the API; books arrive as a prop.
 */
export function BooksGrid({
  books,
  view = "grid",
  isPending,
  isError,
  onRetry,
  filtered = false,
  emptyAction,
}: {
  books: Book[];
  view?: BookView;
  isPending?: boolean;
  isError?: boolean;
  onRetry?: () => void;
  /** True when filters are active, which changes the empty copy entirely. */
  filtered?: boolean;
  emptyAction?: React.ReactNode;
}) {
  const deleteBook = useDeleteBook();
  const [pendingDelete, setPendingDelete] = React.useState<Book | null>(null);

  if (isPending) return <BooksGridSkeleton view={view} />;

  if (isError) {
    return (
      <EmptyState
        icon={TriangleAlert}
        title="Couldn't load your books"
        description="Something went wrong reaching the server. Your library is safe — this is just this page."
        action={
          onRetry && (
            <Button variant="outline" onClick={onRetry}>
              Try again
            </Button>
          )
        }
      />
    );
  }

  if (books.length === 0) {
    return filtered ? (
      <EmptyState
        icon={SearchX}
        title="No books match those filters"
        description="Try a different status or tag, or clear the filters to see everything."
        action={emptyAction}
      />
    ) : (
      <EmptyState
        icon={BookOpen}
        title="Your library is empty"
        description="Add your first book and start tracking what you read."
        action={emptyAction}
      />
    );
  }

  return (
    <>
      <div className={cn(view === "list" ? "flex flex-col gap-3" : GRID_CLASS)}>
        {books.map((book, index) => (
          <BookCard
            key={book.id}
            book={book}
            index={index}
            orientation={view === "list" ? "horizontal" : "vertical"}
            onDelete={setPendingDelete}
          />
        ))}
      </div>

      <ConfirmDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => !open && setPendingDelete(null)}
        title={`Delete "${pendingDelete?.title}"?`}
        description="This removes the book from your library permanently. This cannot be undone."
        pending={deleteBook.isPending}
        onConfirm={() => {
          if (!pendingDelete) return;
          deleteBook.mutate(pendingDelete.id);
          setPendingDelete(null);
        }}
      />
    </>
  );
}
