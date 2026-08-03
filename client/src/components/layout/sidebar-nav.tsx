"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

import { getActiveHref, NAV_ITEMS, NAV_ROW_CLASS } from "./nav-items";

export function SidebarNav({
  layoutId,
  onNavigate,
}: {
  layoutId: string;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const activeHref = getActiveHref(pathname);
  const reduceMotion = useReducedMotion();

  return (
    <nav aria-label="Main">
      <ul className="flex flex-col gap-1">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive = href === activeHref;

          return (
            <li key={href}>
              <Link
                href={href}
                onClick={onNavigate}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  NAV_ROW_CLASS,
                  "relative",
                  isActive
                    ? "text-primary"
                    : "text-foreground/75 hover:bg-white/4 hover:text-foreground",
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId={layoutId}
                    aria-hidden
                    className="absolute inset-0 rounded-xl border border-primary/20 bg-primary/10"
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 380, damping: 32 }
                    }
                  />
                )}
                <Icon
                  className="relative size-5 shrink-0"
                  strokeWidth={isActive ? 2.2 : 1.75}
                />
                <span className="relative">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
