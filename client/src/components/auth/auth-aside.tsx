import type { LucideIcon } from "lucide-react";

import { Logo } from "@/components/layout/logo";
import { ROUTES } from "@/lib/constants";

export interface AuthAsideContent {
  eyebrow: string;
  eyebrowIcon: LucideIcon;
  /** Rendered on two lines; the second is the gold one, per the mockup. */
  title: [string, string];
  subtitle: string;
  features: { icon: LucideIcon; label: string }[];
  quote: { text: string; author: string };
}

/**
 * The brand panel beside the form. Desktop only — the mobile mockup drops it
 * entirely rather than stacking it, so it is never rendered below `lg`.
 *
 * The mockups show a cinematic photograph here, but no such asset exists in
 * the repo. This is a layered gradient standing in for it: a warm bloom from
 * the lower right over the navy base, echoing the lit-bookshelf mood. Dropping
 * a real photograph in later means adding one background-image layer — nothing
 * else about this component changes.
 */
export function AuthAside({ content }: { content: AuthAsideContent }) {
  const {
    eyebrow,
    eyebrowIcon: EyebrowIcon,
    title,
    subtitle,
    features,
    quote,
  } = content;

  return (
    <aside className="relative hidden overflow-hidden rounded-3xl border border-border bg-card p-10 lg:flex lg:flex-col">
      {/* Ambient light, layered back to front. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60rem_40rem_at_85%_85%,oklch(0.7999_0.1146_79.33/0.16),transparent_65%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(40rem_30rem_at_10%_0%,oklch(0.599_0.2299_286.2/0.1),transparent_60%)]"
      />

      <div className="relative">
        <Logo href={ROUTES.home} className="h-9" />
      </div>

      <div className="relative my-auto py-10">
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-white/5 px-3.5 py-1.5 text-xs font-medium text-primary">
          <EyebrowIcon className="size-3.5" />
          {eyebrow}
        </span>

        <h2 className="text-display mt-6 text-5xl">
          {title[0]}
          <br />
          <span className="text-primary">{title[1]}</span>
        </h2>

        <p className="mt-5 max-w-sm text-base leading-relaxed text-muted-foreground">
          {subtitle}
        </p>

        <ul className="mt-8 flex flex-col gap-3.5">
          {features.map(({ icon: Icon, label }) => (
            <li key={label} className="flex items-center gap-3 text-sm">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-primary/10 text-primary">
                <Icon className="size-4" />
              </span>
              {label}
            </li>
          ))}
        </ul>
      </div>

      <figure className="relative border-t border-border pt-6">
        <blockquote className="text-sm text-balance text-muted-foreground italic">
          &ldquo;{quote.text}&rdquo;
        </blockquote>
        <figcaption className="mt-1.5 text-xs text-primary">
          &mdash; {quote.author}
        </figcaption>
      </figure>
    </aside>
  );
}
