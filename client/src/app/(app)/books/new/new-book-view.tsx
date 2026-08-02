"use client";

import { useRouter } from "next/navigation";

import { BookForm } from "@/components/books/book-form";
import { PageHeader } from "@/components/shared/page-header";
import { useCreateBook } from "@/hooks/use-books";
import { ROUTES } from "@/lib/constants";
import type { BookFormValues } from "@/lib/schemas/book";

export function NewBookView() {
  const router = useRouter();
  const createBook = useCreateBook();

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <PageHeader
        title="Add New Book"
        description="Add a new book to your personal library."
      />

      <BookForm
        submitLabel="Add Book"
        cancelHref={ROUTES.books}
        onSubmit={async (values: BookFormValues) => {
          const book = await createBook.mutateAsync(values);
          // The page decides where to go, not the form.
          router.push(ROUTES.book(book.id));
        }}
      />
    </div>
  );
}
