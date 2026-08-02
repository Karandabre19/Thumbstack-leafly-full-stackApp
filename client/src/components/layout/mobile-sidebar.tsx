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

/**
 * The slide-over drawer. It owns both its trigger and its open state — nothing
 * needs lifting into a client shell, which keeps the app layout a Server
 * Component.
 *
 * Enter/exit animation comes from Base UI's own `data-starting-style` /
 * `data-ending-style` CSS transitions rather than Motion. Base UI decides when
 * the popup unmounts, so wrapping it in AnimatePresence would put two
 * libraries in charge of the same lifecycle — and the CSS transition is
 * cheaper anyway.
 */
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
        {/* Base UI's Dialog wants a title; the visible branding is the logo
            lockup, so the accessible name is provided off-screen. */}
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
            {/* Navigating doesn't unmount the sheet, so links close it. */}
            <SidebarNav layoutId="nav-indicator-mobile" onNavigate={close} />
            <LogoutButton onClick={close} />
          </div>

          <div className="mt-auto flex flex-col gap-3 p-4">
            <SidebarArt className="max-w-36" />
            <QuoteCard />

            {/* Omitted entirely rather than shown empty: an avatar beside two
                blank lines reads as a loading bug. Returns with auth. */}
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
