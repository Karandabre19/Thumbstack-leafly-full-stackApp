import { Logo } from "./logo";
import { LogoutButton } from "./logout-button";
import { QuoteCard } from "./quote-card";
import { SidebarArt } from "./sidebar-art";
import { SidebarNav } from "./sidebar-nav";

export function AppSidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-68 flex-col overflow-y-auto border-r border-border bg-card/70 lg:flex">
      <div className="px-6 pt-6 pb-5">
        <Logo className="h-10" />
      </div>

      <div className="flex flex-col gap-1 px-4">
        <SidebarNav layoutId="nav-indicator-desktop" />
        <LogoutButton />
      </div>

      <div className="mt-8 flex flex-col gap-3 px-4 pb-6">
        <SidebarArt />
        <QuoteCard />
      </div>
    </aside>
  );
}
