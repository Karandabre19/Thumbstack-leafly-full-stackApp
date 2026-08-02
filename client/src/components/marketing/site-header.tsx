import { Logo } from "@/components/layout/logo";
import { ButtonLink } from "@/components/ui/button-link";
import { ROUTES } from "@/lib/constants";

/**
 * Brand, sign in, get started. Nothing else.
 *
 * The section nav is gone: the page is short enough to scroll, and an anchor
 * link competing with the primary CTA only splits attention. With two actions
 * left there is also nothing worth hiding behind a hamburger, so the mobile
 * drawer went with it — one fewer interaction between a visitor and signing up.
 *
 * No longer a Client Component as a result.
 */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <div className="container-page flex h-16 items-center gap-3 sm:h-18">
        <Logo href={ROUTES.home} className="h-8 sm:h-9" />

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <ButtonLink
            href={ROUTES.login}
            variant="ghost"
            className="h-10 rounded-xl px-3 sm:px-4"
          >
            Sign in
          </ButtonLink>
          <ButtonLink
            href={ROUTES.register}
            className="h-10 rounded-xl px-3.5 sm:px-4"
          >
            Get Started
          </ButtonLink>
        </div>
      </div>
    </header>
  );
}
