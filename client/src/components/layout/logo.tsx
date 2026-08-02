import Image from "next/image";
import Link from "next/link";

import logo from "@/assets/logo.png";
import { APP_NAME, ROUTES } from "@/lib/constants";
import { cn } from "@/lib/utils";

/**
 * `logo.png` is a complete lockup — the gold book/leaf mark AND the serif
 * wordmark in one asset. Never pair this with a separate "Leafly" text node or
 * the name renders twice.
 *
 * The file is imported from src/assets rather than served from public/ so Next
 * gets intrinsic dimensions at build time and emits a content-hashed URL.
 */
export function Logo({
  className,
  href = ROUTES.dashboard,
}: {
  className?: string;
  href?: string;
}) {
  return (
    <Link
      href={href}
      aria-label={`${APP_NAME} — go to dashboard`}
      className="focus-ring inline-flex shrink-0 rounded-md"
    >
      <Image
        src={logo}
        alt={APP_NAME}
        priority
        className={cn("h-9 w-auto", className)}
      />
    </Link>
  );
}
