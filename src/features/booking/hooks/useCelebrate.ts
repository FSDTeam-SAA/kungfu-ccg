"use client";

import { useReducedMotion } from "framer-motion";
import { useCallback } from "react";

/** Fires confetti from an element's centre. No-op under reduced motion. */
export function useCelebrate() {
  const reduced = useReducedMotion();
  return useCallback(
    (el: Element | null, scale = 1) => {
      if (reduced) return;
      const rect = el?.getBoundingClientRect();
      const origin = rect
        ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
        : { x: window.innerWidth / 2, y: window.innerHeight / 2 };
      void import("../lib/confetti").then((m) =>
        m.fireConfetti({ origin, scale }),
      );
    },
    [reduced],
  );
}
