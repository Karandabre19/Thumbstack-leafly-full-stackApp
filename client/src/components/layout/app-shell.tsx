import { AppHeader } from "./app-header";
import { AppSidebar } from "./app-sidebar";
import { MobileBottomNav } from "./mobile-bottom-nav";
import { MobileHeader } from "./mobile-header";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh lg:pl-68">
      <AppSidebar />
      <AppHeader />
      <MobileHeader />

      <main className="container-page py-6 pb-28 sm:py-8 lg:pb-12">
        {children}
      </main>

      <MobileBottomNav />
    </div>
  );
}
