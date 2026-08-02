"use client";

import { LogOut } from "lucide-react";

import { useLogout } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

import { NAV_ROW_CLASS } from "./nav-items";

/**
 * Sits at the foot of the nav list in both the desktop sidebar and the mobile
 * sheet, matching the mockups. Styled to line up with SidebarNav's items
 * without being one — logout is an action, not a destination, so it stays out
 * of NAV_ITEMS and never participates in active highlighting.
 *
 * A button, not a link: the session cookie is httpOnly, so only the API can
 * clear it. Navigating to /login while still holding one just bounces back to
 * /dashboard via proxy.ts.
 */
export function LogoutButton({
  className,
  onClick,
}: {
  className?: string;
  onClick?: () => void;
}) {
  const logout = useLogout();

  return (
    <button
      type="button"
      disabled={logout.isPending}
      onClick={() => {
        onClick?.();
        logout.mutate();
      }}
      className={cn(
        NAV_ROW_CLASS,
        "w-full text-left text-foreground/75 hover:bg-destructive/10 hover:text-destructive disabled:opacity-60",
        className,
      )}
    >
      <LogOut className="size-5 shrink-0" strokeWidth={1.75} />
      {logout.isPending ? "Signing out…" : "Log out"}
    </button>
  );
}
