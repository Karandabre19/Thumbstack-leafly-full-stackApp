import { BookOpen, Home, PlusCircle, type LucideIcon } from "lucide-react";

import { ROUTES } from "@/lib/constants";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { href: ROUTES.dashboard, label: "Dashboard", icon: Home },
  { href: ROUTES.books, label: "My Books", icon: BookOpen },
  { href: ROUTES.newBook, label: "Add Book", icon: PlusCircle },
];

export const NAV_ROW_CLASS =
  "focus-ring flex min-h-11 items-center gap-3 rounded-xl px-3.5 text-sm font-medium transition-colors duration-200";

export function getActiveHref(pathname: string): string | undefined {
  return NAV_ITEMS.filter(
    ({ href }) => pathname === href || pathname.startsWith(`${href}/`),
  ).sort((a, b) => b.href.length - a.href.length)[0]?.href;
}
