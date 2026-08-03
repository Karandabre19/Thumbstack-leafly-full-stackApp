"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export const EASE = "power3.out";
export const DURATION = { fast: 0.4, base: 0.7, slow: 1.1 } as const;

export { gsap, useGSAP, ScrollTrigger };
