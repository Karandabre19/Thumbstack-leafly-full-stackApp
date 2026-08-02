import { AppShell } from "@/components/layout/app-shell";

/**
 * Nothing to pass down: the shell's interactive pieces read the session from
 * `useCurrentUser()` themselves, which keeps this a Server Component and lets
 * page content stream without waiting on identity.
 *
 * proxy.ts already guarantees a session cookie exists before any route under
 * this layout renders.
 */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
