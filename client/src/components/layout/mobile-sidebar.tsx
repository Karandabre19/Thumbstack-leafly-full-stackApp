"use client";

import * as React from "react";
import { Menu } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { APP_TAGLINE } from "@/lib/constants";

import { Logo } from "./logo";
import { LogoutButton } from "./logout-button";
import { QuoteCard } from "./quote-card";
import { SidebarArt } from "./sidebar-art";
import { SidebarNav } from "./sidebar-nav";
import { useCurrentUser } from "@/hooks/use-auth";

import { initialsOf } from "./user-menu";

export function MobileSidebar() {
  // Same query key as UserMenu, so React Query serves both from one request.
  const { data: user } = useCurrentUser();
  const [open, setOpen] = React.useState(false);
  const close = React.useCallback(() => setOpen(false), []);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        aria-label="Open navigation menu"
        render={<Button variant="ghost" size="icon" className="size-11" />}
      >
        <Menu className="size-5" />
      </SheetTrigger>

      <SheetContent
        side="left"
        className="w-[86%] gap-0 border-border bg-background p-0 sm:max-w-[20rem]"
      >
        <SheetTitle className="sr-only">Navigation</SheetTitle>
        <SheetDescription className="sr-only">
          Move between sections of Leafly.
        </SheetDescription>

        <div className="flex h-full flex-col overflow-y-auto">
          <div className="px-5 pt-5 pb-6">
            <Logo className="h-8" />
            <p className="mt-2 text-sm text-muted-foreground">{APP_TAGLINE}</p>
          </div>

          <div className="flex flex-col gap-1 px-3">
            <SidebarNav layoutId="nav-indicator-mobile" onNavigate={close} />
            <LogoutButton onClick={close} />
          </div>

          <div className="mt-auto flex flex-col gap-3 p-4">
            <SidebarArt className="max-w-36" />
            <QuoteCard />

            {user && (
              <div className="flex items-center gap-3 border-t border-border pt-4">
                <Avatar size="lg">
                  <AvatarFallback>{initialsOf(user.name)}</AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{user.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {user.email}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
