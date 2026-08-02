"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";

import { getQueryClient } from "@/lib/query-client";

export function Providers({ children }: { children: React.ReactNode }) {
  // No useState wrapper needed: getQueryClient already guarantees a single
  // browser instance and a throwaway per server render.
  const queryClient = getQueryClient();

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <Toaster
        theme="dark"
        // Top-centre, not bottom-right: the mobile layout puts a tab bar and a
        // floating action button along the bottom edge, and toasts would land
        // underneath them. Colours come from [data-sonner-toaster] in
        // globals.css, so nothing here fights Sonner's stylesheet.
        position="top-center"
        offset={16}
        duration={4000}
        closeButton
      />
    </QueryClientProvider>
  );
}
