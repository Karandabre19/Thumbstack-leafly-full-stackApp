import { UserMenu } from "./user-menu";

/**
 * Desktop only. Deliberately thin — it holds the account menu and nothing else.
 * Page titles belong to PageHeader inside the page, because the mockups give
 * each screen a different title block (Dashboard's heading vs. Book Detail's
 * "Back to Books"), and baking that into the shell would make every page fight
 * it.
 */
export function AppHeader() {
  return (
    <header className="sticky top-0 z-20 hidden h-16 border-b border-border/60 bg-background/80 backdrop-blur-xl lg:block">
      <div className="container-page flex h-full items-center justify-end">
        <UserMenu showDetails />
      </div>
    </header>
  );
}
