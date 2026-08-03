"use client";

import * as React from "react";
import Image from "next/image";
import { ArrowRight, Check, Sparkles } from "lucide-react";

import heroImage from "@/assets/hero.png";
import { ButtonLink } from "@/components/ui/button-link";
import { ROUTES } from "@/lib/constants";
import { DURATION, EASE, gsap, useGSAP } from "@/lib/gsap";

const ASSURANCES = [
  "Free to use",
  "No credit card",
  "Your library stays private",
];

export function Hero() {
  const root = React.useRef<HTMLElement>(null);
  const glow = React.useRef<HTMLDivElement>(null);

  useGSAP(
    (_context, contextSafe) => {
      const mm = gsap.matchMedia();

      // ── Full motion ────────────────────────────────────────────────────
      mm.add(
        {
          motionOk: "(prefers-reduced-motion: no-preference)",
          pointerFine: "(pointer: fine)",
        },
        (context) => {
          const { motionOk, pointerFine } = context.conditions as {
            motionOk: boolean;
            pointerFine: boolean;
          };

          if (motionOk) {
            const tl = gsap.timeline({
              defaults: { ease: EASE, duration: DURATION.base },
            });

            tl.from(".hero-badge", {
              y: 16,
              opacity: 0,
              duration: DURATION.fast,
            })
              .from(
                ".hero-line",
                { yPercent: 110, opacity: 0, stagger: 0.08 },
                "-=0.25",
              )
              .from(".hero-copy", { y: 14, opacity: 0 }, "-=0.5")
              .from(".hero-cta", { y: 14, opacity: 0, stagger: 0.06 }, "-=0.55")
              .from(
                ".hero-assurance",
                { y: 10, opacity: 0, stagger: 0.05 },
                "-=0.5",
              )
              .from(
                ".hero-media",
                { opacity: 0, scale: 1.06, duration: DURATION.slow },
                "<0.1",
              );

            gsap.to(".hero-media-inner", {
              yPercent: -12,
              scale: 1.08,
              ease: "none",
              scrollTrigger: {
                trigger: root.current,
                start: "top top",
                end: "bottom top",
                scrub: 1,
              },
            });

            gsap.to(".hero-ambient", {
              yPercent: 18,
              ease: "none",
              scrollTrigger: {
                trigger: root.current,
                start: "top top",
                end: "bottom top",
                scrub: 1,
              },
            });
          }

          if (
            motionOk &&
            pointerFine &&
            contextSafe &&
            glow.current &&
            root.current
          ) {
            const moveX = gsap.quickTo(glow.current, "x", {
              duration: 0.6,
              ease: "power3",
            });
            const moveY = gsap.quickTo(glow.current, "y", {
              duration: 0.6,
              ease: "power3",
            });

            let rect = root.current.getBoundingClientRect();
            const measure = () => {
              rect = root.current!.getBoundingClientRect();
            };

            const handleMove = contextSafe((event: PointerEvent) => {
              moveX(event.clientX - rect.left);
              moveY(event.clientY - rect.top);
            });

            const element = root.current;
            element.addEventListener("pointermove", handleMove);
            window.addEventListener("resize", measure, { passive: true });
            window.addEventListener("scroll", measure, { passive: true });

            gsap.to(glow.current, { opacity: 1, duration: DURATION.slow });

            // Listeners are ours to remove — GSAP only reverts tweens.
            return () => {
              element.removeEventListener("pointermove", handleMove);
              window.removeEventListener("resize", measure);
              window.removeEventListener("scroll", measure);
            };
          }
        },
      );

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative overflow-hidden">
      <div
        ref={glow}
        aria-hidden
        className="pointer-events-none absolute -top-48 -left-48 hidden size-96 rounded-full opacity-0 blur-3xl lg:block"
        style={{
          background:
            "radial-gradient(circle, oklch(0.7999 0.1146 79.33 / 0.18), transparent 70%)",
        }}
      />

      <div
        aria-hidden
        className="hero-ambient pointer-events-none absolute inset-0 bg-[radial-gradient(70rem_45rem_at_75%_15%,oklch(0.7999_0.1146_79.33/0.12),transparent_65%)]"
      />
      <div
        aria-hidden
        className="hero-ambient pointer-events-none absolute inset-0 bg-[radial-gradient(50rem_35rem_at_10%_85%,oklch(0.599_0.2299_286.2/0.1),transparent_60%)]"
      />

      <div className="container-page relative pt-14 pb-12 sm:pt-20 sm:pb-16 lg:pt-24">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-10">
          <div className="mx-auto max-w-xl text-center lg:mx-0 lg:text-left">
            <span className="hero-badge inline-flex items-center gap-2 rounded-full border border-border bg-white/5 px-3.5 py-1.5 text-xs font-medium text-primary sm:text-sm">
              <Sparkles className="size-3.5" />
              Your Personal Reading Companion
            </span>

            <h1 className="text-display mt-6 text-4xl sm:text-6xl lg:text-6xl xl:text-7xl">
              {["Organize.", "Track."].map((line) => (
                <span key={line} className="block overflow-hidden pb-1">
                  <span className="hero-line block">{line}</span>
                </span>
              ))}
              <span className="block overflow-hidden pb-1">
                <span className="hero-line block text-primary">
                  Grow as a reader.
                </span>
              </span>
            </h1>

            <p className="hero-copy mx-auto mt-6 max-w-lg text-base leading-relaxed text-balance text-muted-foreground sm:text-lg lg:mx-0">
              Leafly is a private home for your books. Add what you&rsquo;re
              reading, tag it, set its status, and watch your library take
              shape.
            </p>

            <div className="mt-9 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
              <div className="hero-cta w-full sm:w-auto">
                <ButtonLink
                  href={ROUTES.register}
                  size="lg"
                  className="group h-12 w-full rounded-xl text-sm font-semibold sm:w-auto sm:px-7"
                >
                  Create your free library
                  <ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
                </ButtonLink>
              </div>
              <div className="hero-cta w-full sm:w-auto">
                <ButtonLink
                  href="#preview"
                  size="lg"
                  variant="ghost"
                  className="h-12 w-full rounded-xl text-sm font-semibold sm:w-auto"
                >
                  See it in action
                </ButtonLink>
              </div>
            </div>

            <ul className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 lg:justify-start">
              {ASSURANCES.map((item) => (
                <li
                  key={item}
                  className="hero-assurance flex items-center gap-1.5 text-sm text-muted-foreground"
                >
                  <Check aria-hidden className="size-4 text-primary" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="hero-media relative mx-auto w-full max-w-md lg:max-w-none">
            <div className="relative overflow-hidden rounded-3xl border border-border shadow-elevated">
              <div className="hero-media-inner relative">
                <Image
                  src={heroImage}
                  alt="A lit bookshelf with a plant, an open notebook and a steaming mug"
                  placeholder="blur"
                  priority
                  sizes="(min-width: 1024px) 40rem, 100vw"
                  className="h-auto w-full"
                />
              </div>
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-linear-to-t from-background/70 via-transparent to-transparent"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
