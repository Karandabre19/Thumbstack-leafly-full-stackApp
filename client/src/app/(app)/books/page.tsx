import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";

import { BooksView } from "./books-view";

export const metadata = { title: "My Books" };

export default function BooksPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col gap-6">
          <Skeleton className="h-10 w-40" />
          <Skeleton className="h-28 w-full rounded-2xl" />
          <Skeleton className="h-64 w-full rounded-2xl" />
        </div>
      }
    >
      <BooksView />
    </Suspense>
  );
}
