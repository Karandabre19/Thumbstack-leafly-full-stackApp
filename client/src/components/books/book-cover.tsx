import { cn } from "@/lib/utils";

/**
 * Six ambient gradients. The one a book gets is derived from its title, so the
 * same book always renders the same colour — a placeholder that looks chosen
 * rather than random.
 */
const GRADIENTS = [
  "from-status-total/35 to-status-total/5",
  "from-status-reading/35 to-status-reading/5",
  "from-status-completed/35 to-status-completed/5",
  "from-primary/35 to-primary/5",
  "from-destructive/25 to-destructive/5",
  "from-secondary to-card",
];

function hashOf(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function initialsOf(title: string): string {
  return title
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");
}

/**
 * Tier 3 of the cover seam: a book without an image never renders a broken
 * `<img>` or a grey box.
 *
 * A plain `<img>` rather than next/image, because covers are user-supplied
 * URLs from arbitrary hosts and `images.remotePatterns` cannot enumerate the
 * open web. Widening it to a wildcard to satisfy an optional field would be
 * the wrong trade.
 */
export function BookCover({
  title,
  coverUrl,
  className,
}: {
  title: string;
  coverUrl?: string;
  className?: string;
}) {
  const shell = cn(
    "relative overflow-hidden rounded-lg bg-muted shadow-card",
    className,
  );

  if (coverUrl) {
    return (
      <div className={shell}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={coverUrl}
          alt=""
          loading="lazy"
          decoding="async"
          className="size-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        shell,
        "flex items-center justify-center bg-gradient-to-br",
        GRADIENTS[hashOf(title) % GRADIENTS.length],
      )}
      aria-hidden
    >
      <span className="font-serif text-xl font-medium text-foreground/70">
        {initialsOf(title)}
      </span>
    </div>
  );
}
