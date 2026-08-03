import { Logo } from "./logo";
import { MobileSidebar } from "./mobile-sidebar";
import { UserMenu } from "./user-menu";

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
