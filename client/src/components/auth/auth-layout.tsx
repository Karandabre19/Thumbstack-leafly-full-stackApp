import { BookOpen } from "lucide-react";

import { AuthAside, type AuthAsideContent } from "./auth-aside";

/**
 * Two panels on desktop, one column on mobile. The aside removes itself below
 * `lg` rather than stacking, matching the mobile mockup.
 */
export function AuthLayout({
  aside,
  children,
}: {
  aside: AuthAsideContent;
  children: React.ReactNode;
}) {
  return (
    <main className="flex min-h-dvh items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="relative grid w-full max-w-6xl gap-6 lg:grid-cols-2">
        <AuthAside content={aside} />
        {children}

        {/* The seal joining the two panels, per the mockup. Purely decorative,
            so it is hidden from assistive tech and from the mobile layout
            where there is no seam to sit on. */}
        <span
          aria-hidden
          className="absolute top-1/2 left-1/2 hidden size-14 -translate-x-1/2 -translate-y-1/2 place-content-center rounded-full border border-primary/30 bg-background text-primary shadow-glow lg:grid"
        >
          <BookOpen className="size-6" />
        </span>
      </div>
    </main>
  );
}
