"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { Plus } from "lucide-react";

import { ROUTES } from "@/lib/constants";
import { cn } from "@/lib/utils";

import { getActiveHref, NAV_ITEMS, type NavItem } from "./nav-items";

/**
 * Bottom bar layout: Dashboard · [Add Book FAB] · My Books.
 *
 * The mockup has five slots — Dashboard, My Books, FAB, Add Book, Profile — but
 * Profile was cut from scope, and the FAB and the "Add Book" tab were the same
 * destination twice. Promoting Add Book to the FAB alone leaves two real
 * destinations flanking it, which is symmetric and has no duplicate targets.
 */
const TAB_ITEMS: NavItem[] = NAV_ITEMS.filter(
  ({ href }) => href !== ROUTES.newBook,
);

const FAB_ITEM = NAV_ITEMS.find(({ href }) => href === ROUTES.newBook);

export function MobileBottomNav() {
  const pathname = usePathname();
  const activeHref = getActiveHref(pathname);
  const reduceMotion = useReducedMotion();
  const fabActive = activeHref === FAB_ITEM?.href;

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 lg:hidden">
      <nav
        aria-label="Primary"
        className="relative flex items-stretch border-t border-border bg-background/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl"
      >
        {TAB_ITEMS.map(({ href, label, icon: Icon }, index) => {
          const isActive = href === activeHref;

          return (
            <React.Fragment key={href}>
              <Link
                href={href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "focus-ring relative flex min-h-16 flex-1 flex-col items-center justify-center gap-1 text-[0.7rem] font-medium transition-colors",
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-indicator-bottom"
                    aria-hidden
                    // Fixed width, centred — `inset-x` would stretch the
                    // indicator across the whole column, which looks absurd on
                    // a tablet where each tab is ~360px wide.
                    className="absolute top-0 left-1/2 h-0.5 w-10 -translate-x-1/2 rounded-full bg-primary"
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 400, damping: 34 }
                    }
                  />
                )}
                <Icon className="size-5" strokeWidth={isActive ? 2.2 : 1.75} />
                {label}
              </Link>

              {/* Reserve the centre column for the FAB after the first tab. */}
              {index === 0 && <div aria-hidden className="w-20 shrink-0" />}
            </React.Fragment>
          );
        })}

        {FAB_ITEM && (
          <motion.div
            whileTap={reduceMotion ? undefined : { scale: 0.92 }}
            className="absolute inset-x-0 -top-5 mx-auto w-fit"
          >
            <Link
              href={FAB_ITEM.href}
              aria-label={FAB_ITEM.label}
              aria-current={fabActive ? "page" : undefined}
              className={cn(
                "focus-ring flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-glow transition-transform duration-200 hover:scale-105",
                fabActive &&
                  "ring-2 ring-primary/40 ring-offset-2 ring-offset-background",
              )}
            >
              <Plus className="size-6" strokeWidth={2.4} />
            </Link>
          </motion.div>
        )}
      </nav>
    </div>
  );
}
