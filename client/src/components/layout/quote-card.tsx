"use client";

import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

const QUOTES = [
  {
    text: "A reader lives a thousand lives before he dies.",
    author: "George R. R. Martin",
  },
  {
    text: "Reading is the passport to countless adventures.",
    author: "Mary Pope Osborne",
  },
  {
    text: "Reading gives us someplace to go when we have to stay where we are.",
    author: "Mason Cooley",
  },
];

/**
 * Deterministic, not random. The mockups show a different quote per screen, but
 * `Math.random()` would produce different output on the server and the client
 * and break hydration. Hashing the pathname gives per-route variety that both
 * renders agree on.
 */
function pickQuote(pathname: string) {
  let hash = 0;
  for (let i = 0; i < pathname.length; i++) {
    hash = (hash * 31 + pathname.charCodeAt(i)) >>> 0;
  }
  return QUOTES[hash % QUOTES.length];
}

export function QuoteCard({ className }: { className?: string }) {
  const { text, author } = pickQuote(usePathname());

  return (
    <figure
      className={cn(
        "surface-sheen rounded-2xl border border-border bg-white/[0.02] p-4",
        className,
      )}
    >
      <blockquote>
        <span
          aria-hidden
          className="font-serif text-3xl leading-none text-primary"
        >
          &ldquo;
        </span>
        <p className="mt-1 text-sm leading-relaxed text-balance text-foreground/85">
          {text}
        </p>
        <figcaption className="mt-2.5 text-xs text-primary">
          &mdash; {author}
        </figcaption>
      </blockquote>
    </figure>
  );
}
