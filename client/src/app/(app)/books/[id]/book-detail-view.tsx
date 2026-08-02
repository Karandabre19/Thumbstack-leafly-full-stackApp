"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  Clock,
  ExternalLink,
  Pencil,
  TriangleAlert,
  Trash2,
} from "lucide-react";

import { BookCover } from "@/components/books/book-cover";
import { StatusSelect } from "@/components/books/status-select";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { Skeleton } from "@/components/ui/skeleton";
import { useBook, useDeleteBook } from "@/hooks/use-books";
import { ApiError } from "@/lib/api";
import { ROUTES } from "@/lib/constants";

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function BookDetailView({ id }: { id: string }) {
  const router = useRouter();
  const { data: book, isPending, isError, error } = useBook(id);
  const deleteBook = useDeleteBook();
  const [confirming, setConfirming] = React.useState(false);
  const [readDialog, setReadDialog] = React.useState(false);

  const backLink = (
    <ButtonLink
      href={ROUTES.books}
      variant="ghost"
      size="sm"
      className="-ml-2 w-fit text-muted-foreground"
    >
      <ArrowLeft />
      Back to Books
    </ButtonLink>
  );

  if (isPending) {
    return (
      <div className="flex flex-col gap-6">
        {backLink}
        <div className="flex flex-col gap-6 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:p-7">
          <Skeleton className="aspect-3/4 w-40 shrink-0 rounded-lg" />
          <div className="flex-1 space-y-3">
            <Skeleton className="h-8 w-3/5" />
            <Skeleton className="h-4 w-2/5" />
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-10 w-64" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !book) {
    // 404 means the book does not exist, was deleted, or belongs to someone
    // else — the API deliberately does not distinguish, so neither do we.
    const notFound = error instanceof ApiError && error.status === 404;

    return (
      <div className="flex flex-col gap-6">
        {backLink}
        <EmptyState
          icon={TriangleAlert}
          title={notFound ? "Book not found" : "Couldn't load this book"}
          description={
            notFound
              ? "It may have been deleted, or the link is wrong."
              : "Something went wrong reaching the server. Try again in a moment."
          }
          action={
            <ButtonLink href={ROUTES.books} variant="outline">
              Back to your library
            </ButtonLink>
          }
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {backLink}

      <article className="surface-sheen flex flex-col gap-6 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:gap-8 sm:p-7">
        <BookCover
          title={book.title}
          coverUrl={book.coverUrl}
          className="aspect-3/4 w-36 shrink-0 self-start sm:w-44"
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <h1 className="text-display text-3xl sm:text-4xl">{book.title}</h1>
          <p className="mt-2 text-base text-muted-foreground">{book.author}</p>

          {book.tags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {book.tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="font-normal">
                  {tag}
                </Badge>
              ))}
            </div>
          )}

          <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-3 border-t border-border pt-5 text-sm">
            <div className="flex items-center gap-2">
              <CalendarDays className="size-4 text-muted-foreground" />
              <dt className="text-muted-foreground">Added</dt>
              <dd>{formatDate(book.createdAt)}</dd>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="size-4 text-muted-foreground" />
              <dt className="text-muted-foreground">Last updated</dt>
              <dd>{formatDate(book.updatedAt)}</dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:items-center">
            <StatusSelect
              bookId={book.id}
              status={book.status}
              className="h-11 w-full justify-center text-sm sm:w-auto"
            />
            <ButtonLink
              href={ROUTES.editBook(book.id)}
              variant="outline"
              className="h-11 rounded-xl"
            >
              <Pencil />
              Edit Book
            </ButtonLink>
            <Button
              variant="outline"
              className="h-11 rounded-xl text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={() => setConfirming(true)}
            >
              <Trash2 />
              Delete Book
            </Button>
          </div>

          {/*
            Read opens the attached PDF when there is one. When there isn't, it
            says so plainly and offers a search — it never implies the book is
            readable online, because nothing here checks that.
          */}
          <div className="mt-4">
            {book.pdfUrl ? (
              <ButtonLink
                href={book.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="h-11 rounded-xl"
              >
                <BookOpen />
                Read
                <span className="sr-only">(opens the PDF in a new tab)</span>
              </ButtonLink>
            ) : (
              <Button
                variant="outline"
                className="h-11 rounded-xl"
                onClick={() => setReadDialog(true)}
              >
                <BookOpen />
                Read
              </Button>
            )}
          </div>
        </div>
      </article>

      {book.notes && (
        <section className="surface-sheen rounded-2xl border border-border bg-card p-5 sm:p-7">
          <h2 className="font-medium">About this book</h2>
          {/* whitespace-pre-line so the reader's paragraph breaks survive. */}
          <p className="mt-3 leading-relaxed whitespace-pre-line text-foreground/85">
            {book.notes}
          </p>
        </section>
      )}

      {/* Shown when Read is pressed on a book with no PDF attached. */}
      <Dialog open={readDialog} onOpenChange={setReadDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>No PDF attached</DialogTitle>
            <DialogDescription>
              There&rsquo;s no file to open for &ldquo;{book.title}&rdquo;. You
              can attach one, or search for it online — Leafly doesn&rsquo;t
              know whether a copy exists.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="flex-col gap-2 sm:flex-row sm:justify-end">
            <ButtonLink
              href={`https://openlibrary.org/search?q=${encodeURIComponent(
                `${book.title} ${book.author}`,
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              variant="outline"
              className="h-11 rounded-xl"
            >
              Search Open Library
              <ExternalLink />
              <span className="sr-only">(opens in a new tab)</span>
            </ButtonLink>
            <ButtonLink
              href={ROUTES.editBook(book.id)}
              className="h-11 rounded-xl"
            >
              Attach a PDF
            </ButtonLink>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={`Delete "${book.title}"?`}
        description="This removes the book from your library permanently. This cannot be undone."
        pending={deleteBook.isPending}
        onConfirm={() => {
          deleteBook.mutate(book.id, {
            // Leaving the detail page of a book that no longer exists is the
            // page's call, not the mutation's.
            onSuccess: () => router.replace(ROUTES.books),
          });
          setConfirming(false);
        }}
      />
    </div>
  );
}
