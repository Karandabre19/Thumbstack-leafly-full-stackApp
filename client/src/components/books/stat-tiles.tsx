"use client";

import { BookMarked, BookOpen, CheckCircle2, Library } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { Skeleton } from "@/components/ui/skeleton";
import type { BookStats } from "@/types/book";

/**
 * Class strings are written out in full — Tailwind's scanner reads source
 * text, so `bg-status-${key}` would compile to nothing.
 */
const TILES = [
  {
    key: "total",
    label: "Total Books",
    hint: "All books in your collection",
    icon: Library,
    icons: "border-status-total/25 bg-status-total/12 text-status-total",
    bar: "bg-status-total",
  },
  {
    key: "reading",
    label: "Reading",
    hint: "Books you are currently reading",
    icon: BookOpen,
    icons: "border-status-reading/25 bg-status-reading/12 text-status-reading",
    bar: "bg-status-reading",
  },
  {
    key: "completed",
    label: "Completed",
    hint: "Books you have completed",
    icon: CheckCircle2,
    icons:
      "border-status-completed/25 bg-status-completed/12 text-status-completed",
    bar: "bg-status-completed",
  },
  {
    key: "wantToRead",
    label: "Want to Read",
    hint: "Books you plan to read",
    icon: BookMarked,
    icons: "border-status-want/25 bg-status-want/12 text-status-want",
    bar: "bg-status-want",
  },
] as const satisfies ReadonlyArray<{
  key: keyof BookStats;
  label: string;
  hint: string;
  icon: typeof Library;
  icons: string;
  bar: string;
}>;

/** 2×2 on mobile, 4 across on desktop — per the mockups. */
const LAYOUT = "grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4";

export function StatTiles({
  stats,
  isPending,
}: {
  stats?: BookStats;
  isPending?: boolean;
}) {
  const reduceMotion = useReducedMotion();

  if (isPending || !stats) {
    return (
      <div className={LAYOUT}>
        {TILES.map((tile) => (
          <div
            key={tile.key}
            className="rounded-2xl border border-border bg-card p-4 lg:p-5"
          >
            <Skeleton className="size-10 rounded-xl" />
            <Skeleton className="mt-4 h-7 w-12" />
            <Skeleton className="mt-2 h-3 w-20" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={LAYOUT}>
      {TILES.map((tile, index) => (
        <motion.div
          key={tile.key}
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.35,
            delay: reduceMotion ? 0 : index * 0.05,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="surface-sheen relative overflow-hidden rounded-2xl border border-border bg-card p-4 lg:p-5"
        >
          <span
            className={`inline-flex size-10 items-center justify-center rounded-xl border ${tile.icons}`}
          >
            <tile.icon className="size-5" />
          </span>

          <p className="mt-4 text-2xl font-semibold tabular-nums lg:text-3xl">
            {stats[tile.key]}
          </p>
          <p className="mt-0.5 text-sm font-medium">{tile.label}</p>
          <p className="mt-1 hidden text-xs text-muted-foreground lg:block">
            {tile.hint}
          </p>

          {/* The coloured underline from the mobile mockup. */}
          <span
            aria-hidden
            className={`absolute inset-x-4 bottom-0 h-0.5 rounded-full lg:hidden ${tile.bar}`}
          />
        </motion.div>
      ))}
    </div>
  );
}
