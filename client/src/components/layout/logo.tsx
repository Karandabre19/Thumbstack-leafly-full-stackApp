import Image from "next/image";
import Link from "next/link";

import logo from "@/assets/logo.png";
import { APP_NAME, ROUTES } from "@/lib/constants";
import { cn } from "@/lib/utils";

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
