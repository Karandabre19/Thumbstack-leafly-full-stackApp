"use client";

import { LogOut } from "lucide-react";

import { useLogout } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

import { NAV_ROW_CLASS } from "./nav-items";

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
