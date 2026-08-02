import Link from "next/link";

import { Logo } from "@/components/layout/logo";
import { ROUTES } from "@/lib/constants";

/**
 * The form panel. Owns the heading block, the switch link, and the surface —
 * so Login and Register differ only in copy and the fields they pass as
 * children, not in layout.
 *
 * The switch link appears once per breakpoint, not twice: the desktop mockup
 * puts it top-right, the mobile mockup puts it under the form. Rendering both
 * everywhere would be the same destination twice on one screen.
 */
export function AuthCard({
  title,
  subtitle,
  switchPrompt,
  switchLabel,
  switchHref,
  children,
}: {
  title: string;
  subtitle: string;
  switchPrompt: string;
  switchLabel: string;
  switchHref: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col rounded-3xl border border-border bg-card/70 p-6 sm:p-8 lg:p-10">
      <div className="hidden justify-end lg:flex">
        <SwitchLink
          prompt={switchPrompt}
          label={switchLabel}
          href={switchHref}
        />
      </div>

      {/* The desktop aside carries the logo; on mobile it has to live here. */}
      <Logo href={ROUTES.home} className="mb-6 h-8 lg:hidden" />

      <div className="text-center">
        <h1 className="text-display text-3xl sm:text-4xl">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
      </div>

      <div className="mt-8">{children}</div>

      <div className="mt-6 text-center lg:hidden">
        <SwitchLink
          prompt={switchPrompt}
          label={switchLabel}
          href={switchHref}
        />
      </div>
    </section>
  );
}

/** Same link, two placements — desktop top-right, mobile below the form. */
function SwitchLink({
  prompt,
  label,
  href,
}: {
  prompt: string;
  label: string;
  href: string;
}) {
  return (
    <span className="text-sm text-muted-foreground">
      {prompt}{" "}
      <Link
        href={href}
        className="focus-ring rounded-md font-medium text-primary hover:underline"
      >
        {label}
      </Link>
    </span>
  );
}
