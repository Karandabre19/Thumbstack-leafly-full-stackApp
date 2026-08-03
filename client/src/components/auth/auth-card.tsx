"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { Logo } from "@/components/layout/logo";
import { ROUTES } from "@/lib/constants";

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
  const reduceMotion = useReducedMotion();

  return (
    <section className="flex flex-col rounded-3xl border border-border bg-card/70 p-6 sm:p-8 lg:p-10">
      <Logo href={ROUTES.home} className="mb-6 h-8 lg:hidden" />

      <div className="text-center">
        <h1 className="text-display text-3xl sm:text-4xl">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
      </div>

      <div className="mt-8">{children}</div>

      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: 0.4,
          delay: reduceMotion ? 0 : 0.25,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="mt-8 border-t border-border pt-6 text-center"
      >
        <p className="text-sm text-muted-foreground">
          {switchPrompt}{" "}
          <Link
            href={switchHref}
            className="focus-ring group ml-0.5 inline-flex items-center gap-1 rounded-md font-medium text-primary"
          >
            <span className="underline-offset-4 group-hover:underline">
              {switchLabel}
            </span>
            <ArrowRight
              aria-hidden
              className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
            />
          </Link>
        </p>
      </motion.div>
    </section>
  );
}
