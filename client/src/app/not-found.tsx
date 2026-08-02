import { BookX } from "lucide-react";

import { Logo } from "@/components/layout/logo";
import { ButtonLink } from "@/components/ui/button-link";
import { ROUTES } from "@/lib/constants";

export const metadata = { title: "Page not found" };

/**
 * Root 404. Lives outside every route group so it covers marketing, auth and
 * app URLs alike — which is why it carries its own logo and offers both a
 * signed-out and a signed-in destination rather than assuming either.
 */
export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-5 py-12 text-center">
      <Logo href={ROUTES.home} className="h-9" />

      <span className="mt-10 flex size-14 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-primary">
        <BookX className="size-6" />
      </span>

      <p className="mt-6 font-mono text-sm text-muted-foreground">404</p>
      <h1 className="text-display mt-2 text-3xl sm:text-4xl">
        This page isn&rsquo;t on the shelf
      </h1>
      <p className="mt-3 max-w-sm text-sm text-balance text-muted-foreground">
        The link may be broken, or the page may have been removed.
      </p>

      <div className="mt-8 flex flex-col gap-2 sm:flex-row">
        <ButtonLink href={ROUTES.dashboard} className="h-11 rounded-xl">
          Go to your dashboard
        </ButtonLink>
        <ButtonLink
          href={ROUTES.home}
          variant="outline"
          className="h-11 rounded-xl"
        >
          Back to home
        </ButtonLink>
      </div>
    </main>
  );
}
