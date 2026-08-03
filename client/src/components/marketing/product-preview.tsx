"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";

import dashboardPreview from "@/assets/dashboard-preview.png";

export function ProductPreview() {
  const reduceMotion = useReducedMotion();

  return (
    <section id="preview" className="scroll-mt-20">
      <div className="container-page relative pb-16 sm:pb-20 lg:pb-24">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-2/3 bg-[radial-gradient(50rem_28rem_at_50%_0%,oklch(0.7999_0.1146_79.33/0.12),transparent_70%)]"
        />

        <motion.figure
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="surface-sheen relative mx-auto max-w-5xl overflow-hidden rounded-2xl border border-border bg-card shadow-elevated"
        >
          <Image
            src={dashboardPreview}
            alt="The Leafly dashboard: reading counts, filters, and a grid of book covers with their status."
            placeholder="blur"
            sizes="(min-width: 1024px) 64rem, 100vw"
            className="h-auto w-full"
          />

          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-background to-transparent"
          />
        </motion.figure>

        <figcaption className="mt-5 text-center text-sm text-muted-foreground">
          Your whole library at a glance — counts, filters, and every cover in
          one place.
        </figcaption>
      </div>
    </section>
  );
}
