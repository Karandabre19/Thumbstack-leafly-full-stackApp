import Image from "next/image";

import plantWithBooks from "@/assets/plant_with_Book.png";
import { cn } from "@/lib/utils";

/**
 * The plant-and-books illustration. A standalone block rather than part of
 * QuoteCard — the desktop mockup shows it sitting above the quote, and
 * overlaying it on the text clipped the attribution line.
 *
 * The source art is centred inside wide transparent margins, so a square box
 * plus object-cover trims the dead space without cropping the subject.
 */
export function SidebarArt({ className }: { className?: string }) {
  return (
    <Image
      src={plantWithBooks}
      alt=""
      aria-hidden
      className={cn(
        "pointer-events-none mx-auto aspect-square w-full max-w-44 object-cover select-none",
        className,
      )}
    />
  );
}
