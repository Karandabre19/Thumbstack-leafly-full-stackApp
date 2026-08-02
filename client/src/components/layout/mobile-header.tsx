import { Logo } from "./logo";
import { MobileSidebar } from "./mobile-sidebar";
import { UserMenu } from "./user-menu";

/**
 * Mobile and tablet only — hidden at `lg`, where AppSidebar + AppHeader take
 * over. Structurally different from the desktop header rather than the same
 * component with breakpoint branching: it leads with the drawer trigger and
 * carries the logo, which the desktop header never does (the sidebar owns it).
 */
export function MobileHeader() {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b border-border/60 bg-background/85 px-3 backdrop-blur-xl lg:hidden">
      <MobileSidebar />
      <Logo className="h-7" />
      <div className="ml-auto">
        <UserMenu />
      </div>
    </header>
  );
}
