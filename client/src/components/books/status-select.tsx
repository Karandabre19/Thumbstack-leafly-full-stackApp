"use client";

import { Check, ChevronDown } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useUpdateBook } from "@/hooks/use-books";
import { STATUS_META } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { BOOK_STATUSES, type BookStatus } from "@/types/book";

export function StatusSelect({
  bookId,
  status,
  className,
}: {
  bookId: string;
  status: BookStatus;
  className?: string;
}) {
  const updateBook = useUpdateBook();
  const meta = STATUS_META[status];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Reading status: ${meta.label}. Change it`}
        disabled={updateBook.isPending}
        className={cn(
          "focus-ring inline-flex min-h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors",
          meta.chip,
          className,
        )}
      >
        {meta.label}
        <ChevronDown className="size-3.5 opacity-70" />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="start" className="w-auto min-w-44">
        {BOOK_STATUSES.map((option) => (
          <DropdownMenuItem
            key={option}
            onClick={() => {
              if (option === status) return;
              updateBook.mutate({ id: bookId, input: { status: option } });
            }}
          >
            <span
              className={cn("size-2 rounded-full", STATUS_META[option].dot)}
            />
            {STATUS_META[option].label}
            {option === status && <Check className="ml-auto size-3.5" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
