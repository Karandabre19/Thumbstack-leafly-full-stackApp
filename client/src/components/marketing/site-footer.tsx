import { Logo } from "@/components/layout/logo";
import { APP_NAME, ROUTES } from "@/lib/constants";

/**
 * Brand, one line, copyright.
 *
 * The mockup's Twitter/GitHub/Instagram icons are omitted — there are no
 * accounts to link to. The nav links are gone too: repeating Sign in and Get
 * Started here added a third and fourth copy of the same two destinations
 * already sitting in the header and the CTA section.
 */
export function SiteFooter() {
  return (
    <footer className="border-t border-border/60">
      <div className="container-page flex flex-col items-center gap-4 py-10 sm:flex-row sm:justify-between">
        <Logo href={ROUTES.home} className="h-8" />

        <p className="text-sm text-muted-foreground">
          A calm place to keep track of what you read.
        </p>

        <p className="text-sm text-muted-foreground">
          &copy; {new Date().getFullYear()} {APP_NAME}
        </p>
      </div>
    </footer>
  );
}
