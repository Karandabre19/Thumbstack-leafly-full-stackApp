"use client";

import { ArrowRight, Check, Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { ButtonLink } from "@/components/ui/button-link";
import { ROUTES } from "@/lib/constants";

/**
 * Replaces the invented "Join 1,000+ readers" line and its three stock
 * avatars. Inventing users on a portfolio piece is the same defect as a nav
 * link that goes nowhere — and these three claims are things a visitor can
 * verify in thirty seconds, which is what actually lowers hesitation.
 */
const ASSURANCES = [
  "Free to use",
  "No credit card",
  "Your library stays private",
];

export function Hero() {
  const reduceMotion = useReducedMotion();

  // One considered entrance: each child rises 12px and fades, 50ms apart.
  const rise = (index: number) => ({
    initial: reduceMotion ? false : { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: 0.5,
      delay: reduceMotion ? 0 : index * 0.05,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  });

  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(70rem_45rem_at_75%_15%,oklch(0.7999_0.1146_79.33/0.14),transparent_65%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(50rem_35rem_at_10%_85%,oklch(0.599_0.2299_286.2/0.1),transparent_60%)]"
      />

      {/* Tighter than a full `section-y`: the product preview should peek above
          the fold rather than sitting a full screen below it. */}
      <div className="container-page relative pt-14 pb-12 sm:pt-20 sm:pb-16 lg:pt-24">
        <div className="mx-auto max-w-3xl text-center">
          <motion.span
            {...rise(0)}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-white/5 px-3.5 py-1.5 text-xs font-medium text-primary sm:text-sm"
          >
            <Sparkles className="size-3.5" />
            Your Personal Reading Companion
          </motion.span>

          <motion.h1
            {...rise(1)}
            className="text-display mt-6 text-4xl sm:text-6xl lg:text-7xl"
          >
            Organize.
            <br />
            Track.
            <br />
            <span className="text-primary">Grow as a reader.</span>
          </motion.h1>

          {/*
            Says plainly what the product is. The headline above is evocative
            but never answers "what is this?" — a visitor should not have to
            scroll to find out.
          */}
          <motion.p
            {...rise(2)}
            className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-balance text-muted-foreground sm:text-lg"
          >
            Leafly is a private home for your books. Add what you&rsquo;re
            reading, tag it, set its status, and watch your library take shape.
          </motion.p>

          {/*
            One obvious action. The primary CTA names the outcome and removes
            the cost question in the same breath; the secondary is visually
            quieter and scrolls to proof rather than competing for the click.
          */}
          <motion.div
            {...rise(3)}
            className="mt-9 flex flex-col items-center gap-3 sm:flex-row sm:justify-center"
          >
            <ButtonLink
              href={ROUTES.register}
              size="lg"
              className="h-12 w-full rounded-xl text-sm font-semibold sm:w-auto sm:px-7"
            >
              Create your free library
              <ArrowRight />
            </ButtonLink>
            <ButtonLink
              href="#preview"
              size="lg"
              variant="ghost"
              className="h-12 w-full rounded-xl text-sm font-semibold sm:w-auto"
            >
              See it in action
            </ButtonLink>
          </motion.div>

          <motion.ul
            {...rise(4)}
            className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-2"
          >
            {ASSURANCES.map((item) => (
              <li
                key={item}
                className="flex items-center gap-1.5 text-sm text-muted-foreground"
              >
                <Check aria-hidden className="size-4 text-primary" />
                {item}
              </li>
            ))}
          </motion.ul>
        </div>
      </div>
    </section>
  );
}
