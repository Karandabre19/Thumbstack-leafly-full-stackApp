"use client";

import { LayoutGrid, List, RotateCcw, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useBookFilters } from "@/hooks/use-book-filters";
import { STATUS_META } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { BOOK_STATUSES, type BookStatus } from "@/types/book";

const ALL = "__all__";

/**
 * Renders the status, tag, search and view controls, and reads/writes them
 * through useBookFilters. It keeps no local copy of filter state — the URL is
 * the single source of truth — and it never fetches books.
 */
export function FiltersBar({ tags }: { tags: string[] }) {
  const {
    status,
    tag,
    view,
    searchDraft,
    hasActiveFilters,
    setSearchDraft,
    setStatus,
    setTag,
    setView,
    clearFilters,
  } = useBookFilters();

  return (
    <div className="surface-sheen rounded-2xl border border-border bg-card/60 p-4">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
        <div className="flex flex-1 flex-col gap-1.5">
          <Label
            htmlFor="book-search"
            className="text-xs text-muted-foreground"
          >
            Search
          </Label>
          <div className="relative">
            <Search
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="book-search"
              value={searchDraft}
              onChange={(event) => setSearchDraft(event.target.value)}
              placeholder="Search by title or author"
              className="h-11 rounded-xl bg-white/3 pl-10"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:flex lg:items-end">
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-muted-foreground">
              Filter by Status
            </Label>
            <Select
              value={status ?? ALL}
              onValueChange={(value) =>
                setStatus(value === ALL ? undefined : (value as BookStatus))
              }
            >
              <SelectTrigger className="h-11 min-w-40 rounded-xl bg-white/3">
                {/*
                  Base UI renders the raw *value* unless given a mapper — with
                  a bare <SelectValue /> the trigger showed the literal
                  "__all__" sentinel instead of a label.
                */}
                <SelectValue>
                  {(value) =>
                    value === ALL
                      ? "All Statuses"
                      : (STATUS_META[value as BookStatus]?.label ?? "All Statuses")
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All Statuses</SelectItem>
                {BOOK_STATUSES.map((option) => (
                  <SelectItem key={option} value={option}>
                    {STATUS_META[option].label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-muted-foreground">
              Filter by Tags
            </Label>
            <Select
              value={tag ?? ALL}
              onValueChange={(value) =>
                setTag(value === ALL ? undefined : String(value))
              }
            >
              <SelectTrigger className="h-11 min-w-40 rounded-xl bg-white/3">
                <SelectValue>
                  {(value) => (value === ALL ? "All Tags" : String(value))}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All Tags</SelectItem>
                {tags.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 lg:justify-end">
          <Button
            variant="ghost"
            className="h-11 rounded-xl"
            // Disabled rather than hidden: a control that appears and vanishes
            // as you type makes the row jump.
            disabled={!hasActiveFilters}
            onClick={clearFilters}
          >
            <RotateCcw />
            Clear Filters
          </Button>

          <div
            role="group"
            aria-label="Layout"
            className="flex items-center rounded-xl border border-border p-0.5"
          >
            {(
              [
                { value: "grid", icon: LayoutGrid, label: "Grid view" },
                { value: "list", icon: List, label: "List view" },
              ] as const
            ).map(({ value, icon: Icon, label }) => (
              <button
                key={value}
                type="button"
                aria-label={label}
                aria-pressed={view === value}
                onClick={() => setView(value)}
                className={cn(
                  "focus-ring flex size-10 items-center justify-center rounded-[10px] transition-colors",
                  view === value
                    ? "bg-primary/15 text-primary"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className="size-4" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
