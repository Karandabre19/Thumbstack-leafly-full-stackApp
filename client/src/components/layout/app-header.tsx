import { UserMenu } from "./user-menu";

export function AppHeader() {
  return (
    <header className="sticky top-0 z-20 hidden h-16 border-b border-border/60 bg-background/80 backdrop-blur-xl lg:block">
      <div className="container-page flex h-full items-center justify-end">
        <UserMenu showDetails />
      </div>
    </header>
  );
}
