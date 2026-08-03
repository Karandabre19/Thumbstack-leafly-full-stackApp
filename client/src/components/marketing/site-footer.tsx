import { Logo } from "@/components/layout/logo";
import { APP_NAME, ROUTES } from "@/lib/constants";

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
