"use client";

import { ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { ButtonLink } from "@/components/ui/button-link";
import { ROUTES } from "@/lib/constants";

export function CallToAction() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="border-t border-border/60">
      <div className="container-page section-y">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="surface-sheen relative overflow-hidden rounded-3xl border border-border bg-card px-6 py-14 text-center sm:px-12 sm:py-20"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(40rem_25rem_at_50%_0%,oklch(0.7999_0.1146_79.33/0.14),transparent_70%)]"
          />

          <div className="relative mx-auto max-w-xl">
            <h2 className="text-display text-3xl sm:text-4xl lg:text-5xl">
              Your next chapter starts here
            </h2>
            <p className="mt-4 text-base text-balance text-muted-foreground">
              Build a library you actually enjoy returning to. Free to start,
              and it takes about a minute.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <ButtonLink
                href={ROUTES.register}
                size="lg"
                className="h-12 rounded-xl text-sm font-semibold"
              >
                Create your account
                <ArrowRight />
              </ButtonLink>
              <ButtonLink
                href={ROUTES.login}
                size="lg"
                variant="outline"
                className="h-12 rounded-xl text-sm font-semibold"
              >
                I already have one
              </ButtonLink>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
