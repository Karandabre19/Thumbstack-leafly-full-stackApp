"use client";

import { useRouter } from "next/navigation";
import { TriangleAlert } from "lucide-react";

import { BookForm } from "@/components/books/book-form";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { ButtonLink } from "@/components/ui/button-link";
import { Skeleton } from "@/components/ui/skeleton";
import { useBook, useUpdateBook } from "@/hooks/use-books";
import { ROUTES } from "@/lib/constants";
import type { BookFormValues } from "@/lib/schemas/book";

export function EditBookView({ id }: { id: string }) {
  const router = useRouter();
  const { data: book, isPending, isError } = useBook(id);
  const updateBook = useUpdateBook();

  if (isPending) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-128 w-full rounded-2xl" />
      </div>
    );
  }

  if (isError || !book) {
    return (
      <div className="mx-auto w-full max-w-3xl">
        <EmptyState
          icon={TriangleAlert}
          title="Book not found"
          description="It may have been deleted, or the link is wrong."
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
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <PageHeader title="Edit Book" description={book.title} />

      <BookForm
        // Keyed by id so navigating between two edit pages remounts the form
        // with the right defaults instead of keeping the first book's values.
        key={book.id}
        defaultValues={{
          title: book.title,
          author: book.author,
          coverUrl: book.coverUrl,
          pdfUrl: book.pdfUrl,
          // "" rather than undefined: the textarea is controlled, and React
          // warns when a controlled input flips from undefined to a value.
          notes: book.notes ?? "",
          tags: book.tags,
          status: book.status,
        }}
        submitLabel="Save Changes"
        cancelHref={ROUTES.book(book.id)}
        onSubmit={async (values: BookFormValues) => {
          await updateBook.mutateAsync({ id: book.id, input: values });
          router.push(ROUTES.book(book.id));
        }}
      />
    </div>
  );
}
