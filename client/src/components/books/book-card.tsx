"use client";

import Link from "next/link";
import { BookOpen, Pencil, Trash2 } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { BookCover } from "@/components/books/book-cover";
import { StatusSelect } from "@/components/books/status-select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { ROUTES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { Book } from "@/types/book";

export function BookCard({
  book,
  orientation = "vertical",
  onDelete,
  index = 0,
}: {
  book: Book;
  orientation?: "vertical" | "horizontal";
  onDelete: (book: Book) => void;
  index?: number;
}) {
  const reduceMotion = useReducedMotion();
  const isHorizontal = orientation === "horizontal";

  const actions = (
    <div className="flex items-center gap-0.5">
      {book.pdfUrl && (
        <ButtonLink
          href={book.pdfUrl}
          target="_blank"
          rel="noopener noreferrer"
          variant="ghost"
          size="icon"
          aria-label={`Read ${book.title}`}
          className="size-11 text-primary sm:size-9"
        >
          <BookOpen />
        </ButtonLink>
      )}
      <ButtonLink
        href={ROUTES.editBook(book.id)}
        variant="ghost"
        size="icon"
        aria-label={`Edit ${book.title}`}
        className="size-11 sm:size-9"
      >
        <Pencil />
      </ButtonLink>
      <Button
        variant="ghost"
        size="icon"
        aria-label={`Delete ${book.title}`}
        className="size-11 text-muted-foreground hover:text-destructive sm:size-9"
        onClick={() => onDelete(book)}
      >
        <Trash2 />
      </Button>
    </div>
  );

  const meta = (
    <>
      <h3 className="line-clamp-2 leading-snug font-medium">
        <Link
          href={ROUTES.book(book.id)}
          className="focus-ring after:absolute after:inset-0 after:rounded-2xl"
        >
          {book.title}
        </Link>
      </h3>
      <p className="mt-0.5 truncate text-sm text-muted-foreground">
        {book.author}
      </p>

      {book.tags.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {book.tags.slice(0, 2).map((tag) => (
            <Badge key={tag} variant="secondary" className="font-normal">
              {tag}
            </Badge>
          ))}
          {book.tags.length > 2 && (
            <Badge variant="secondary" className="font-normal">
              +{book.tags.length - 2}
            </Badge>
          )}
        </div>
      )}
    </>
  );

  return (
    <motion.article
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.35,
        // Capped so a long shelf doesn't take a second to finish appearing.
        delay: reduceMotion ? 0 : Math.min(index, 8) * 0.05,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={cn(
        "group surface-sheen relative rounded-2xl border border-border bg-card p-3 transition-[border-color,transform,box-shadow] duration-200",
        "hover:-translate-y-px hover:border-white/15 hover:shadow-elevated",
        isHorizontal ? "flex gap-3" : "flex gap-3 sm:flex-col sm:gap-0",
      )}
    >
      <BookCover
        title={book.title}
        coverUrl={book.coverUrl}
        className={cn(
          "h-28 w-20 shrink-0",
          !isHorizontal && "sm:mb-3 sm:aspect-4/5 sm:h-auto sm:w-full",
        )}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {meta}

        <div className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-1.5 pt-2.5">
          <div className="relative z-10 mr-auto">
            <StatusSelect bookId={book.id} status={book.status} />
          </div>
          <div className="relative z-10 ml-auto">{actions}</div>
        </div>
      </div>
    </motion.article>
  );
}
