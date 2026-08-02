"use client";

import { BookOpen, Bookmark, Sparkles, TrendingUp } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

const FEATURES = [
  {
    icon: BookOpen,
    title: "Organize Your Books",
    description:
      "Add books, categorize them with tags, and organize by your reading status.",
  },
  {
    icon: TrendingUp,
    title: "Track Progress",
    description:
      "Visualize your reading habits and track your progress over time.",
  },
  {
    icon: Bookmark,
    title: "Smart Filtering",
    description:
      "Filter by status or tags to quickly find the books you're looking for.",
  },
  {
    icon: Sparkles,
    title: "Beautiful Experience",
    description:
      "A clean, calm, and beautiful interface designed for readers like you.",
  },
];

export function Features() {
  const reduceMotion = useReducedMotion();

  return (
    // scroll-mt clears the sticky header, or the heading lands underneath it.
    <section id="features" className="scroll-mt-20 border-t border-border/60">
      <div className="container-page section-y">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-medium tracking-[0.2em] text-primary uppercase">
            Features
          </p>
          <h2 className="text-display mt-4 text-3xl sm:text-4xl lg:text-5xl">
            Everything you need to manage your reading journey
          </h2>
          <p className="mt-4 text-base text-balance text-muted-foreground">
            Simple, powerful tools to help you focus on what matters most —
            reading.
          </p>
        </div>

        <ul className="mt-12 grid gap-3.5 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, description }, index) => (
            <motion.li
              key={title}
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{
                duration: 0.45,
                delay: reduceMotion ? 0 : index * 0.05,
                ease: [0.22, 1, 0.36, 1],
              }}
              // Hover is pure CSS — cheaper than a JS-driven animation for an
              // effect this simple, and consistent with the book cards.
              className="surface-sheen flex gap-4 rounded-2xl border border-border bg-card p-5 transition-[border-color,transform,box-shadow] duration-200 hover:-translate-y-px hover:border-white/15 hover:shadow-elevated lg:flex-col lg:items-center lg:gap-0 lg:p-6 lg:text-center"
            >
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full border border-primary/20 bg-primary/10 text-primary lg:mb-5">
                <Icon className="size-5" />
              </span>
              <div>
                <h3 className="font-medium">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {description}
                </p>
              </div>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
