import { BookOpen, Home, PlusCircle, type LucideIcon } from "lucide-react";

import { ROUTES } from "@/lib/constants";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

/**
 * The single source of nav truth — desktop sidebar, mobile sheet and bottom bar
 * all read from here, so a destination can never appear in one and not another.
 *
 * Profile is deliberately absent: it was cut from scope, and a nav item that
 * routes nowhere is a bug, not a placeholder.
 */
export const NAV_ITEMS: NavItem[] = [
  { href: ROUTES.dashboard, label: "Dashboard", icon: Home },
  { href: ROUTES.books, label: "My Books", icon: BookOpen },
  { href: ROUTES.newBook, label: "Add Book", icon: PlusCircle },
];

/**
 * Shared by SidebarNav's links and LogoutButton so the two line up exactly.
 * Logout differs only in its hover colour, which is why it isn't a NAV_ITEM.
 * min-h-11 is 44px — the minimum comfortable touch target.
 */
export const NAV_ROW_CLASS =
  "focus-ring flex min-h-11 items-center gap-3 rounded-xl px-3.5 text-sm font-medium transition-colors duration-200";

/**
 * Longest match wins.
 *
 * `/books/new` is a prefix match for both `/books` and `/books/new`, so a naive
 * `startsWith` highlights two items at once. Sorting by href length and taking
 * the first picks the most specific route. The `${href}/` guard also stops
 * `/books` from matching a hypothetical `/booksale`.
 */
export function getActiveHref(pathname: string): string | undefined {
  return NAV_ITEMS.filter(
    ({ href }) => pathname === href || pathname.startsWith(`${href}/`),
  ).sort((a, b) => b.href.length - a.href.length)[0]?.href;
}
