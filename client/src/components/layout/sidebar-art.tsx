import Image from "next/image";

import plantWithBooks from "@/assets/plant_with_Book.png";
import { cn } from "@/lib/utils";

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
