"use client";

import { ChevronDown, LogOut, User } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentUser, useLogout } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

export function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function UserMenu({ showDetails = false }: { showDetails?: boolean }) {
  const { data: user, isPending } = useCurrentUser();
  const logout = useLogout();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Account menu"
        className={cn(
          "focus-ring flex min-h-11 items-center gap-2 rounded-full transition-colors",
          showDetails && "pr-2 pl-1 hover:bg-white/4",
        )}
      >
        <Avatar>
          <AvatarFallback>
            {user ? initialsOf(user.name) : <User className="size-4" />}
          </AvatarFallback>
        </Avatar>
        {showDetails && (
          <>
            {isPending ? (
              <Skeleton className="h-4 w-24" />
            ) : (
              user && <span className="text-sm font-medium">{user.name}</span>
            )}
            <ChevronDown className="size-4 text-muted-foreground" />
          </>
        )}
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="w-auto min-w-56"
      >
        {user && (
          <>
            <div className="px-1.5 py-1.5">
              <p className="truncate text-sm font-medium">{user.name}</p>
              <p className="truncate text-xs text-muted-foreground">
                {user.email}
              </p>
            </div>
            <DropdownMenuSeparator />
          </>
        )}
        <DropdownMenuItem
          variant="destructive"
          disabled={logout.isPending}
          onClick={() => logout.mutate()}
        >
          <LogOut />
          {logout.isPending ? "Signing out…" : "Log out"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
