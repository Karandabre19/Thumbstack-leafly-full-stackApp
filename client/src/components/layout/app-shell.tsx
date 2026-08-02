import { AppHeader } from "./app-header";
import { AppSidebar } from "./app-sidebar";
import { MobileBottomNav } from "./mobile-bottom-nav";
import { MobileHeader } from "./mobile-header";

/**
 * Composition root for every authenticated screen.
 *
 * Stays a Server Component — each interactive piece (drawer, nav indicators,
 * account menu) marks itself `"use client"` and reads what it needs from its
 * own hook, so nothing has to be threaded through here and page content is
 * free to stream.
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh lg:pl-68">
      <AppSidebar />
      <AppHeader />
      <MobileHeader />

      {/*
        pb-28 clears the fixed bottom bar and its overhanging FAB on mobile;
        at lg the bar is gone, so the padding drops back to normal.
      */}
      <main className="container-page py-6 pb-28 sm:py-8 lg:pb-12">
        {children}
      </main>

      <MobileBottomNav />
    </div>
  );
}
