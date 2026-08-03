"use client";

import * as React from "react";
import { useMotionValue, useReducedMotion, useSpring } from "motion/react";

export function usePointerGlow<T extends HTMLElement>() {
  const ref = React.useRef<T>(null);
  const reduceMotion = useReducedMotion();
  const [enabled, setEnabled] = React.useState(false);

  // Raw pointer position, relative to the element's top-left.
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springConfig = { stiffness: 120, damping: 22, mass: 0.6 };
  const glowX = useSpring(x, springConfig);
  const glowY = useSpring(y, springConfig);

  React.useEffect(() => {
    if (reduceMotion) return;

    if (!window.matchMedia("(pointer: fine)").matches) return;

    const element = ref.current;
    if (!element) return;

    setEnabled(true);

    let rect = element.getBoundingClientRect();
    const measure = () => {
      rect = element.getBoundingClientRect();
    };

    const handleMove = (event: PointerEvent) => {
      x.set(event.clientX - rect.left);
      y.set(event.clientY - rect.top);
    };

    element.addEventListener("pointermove", handleMove);
    window.addEventListener("resize", measure, { passive: true });
    window.addEventListener("scroll", measure, { passive: true });

    return () => {
      element.removeEventListener("pointermove", handleMove);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure);
    };
  }, [reduceMotion, x, y]);

  return { ref, x: glowX, y: glowY, enabled };
}
