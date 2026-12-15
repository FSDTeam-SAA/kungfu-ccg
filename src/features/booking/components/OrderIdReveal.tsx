"use client";

import { motion, useReducedMotion } from "framer-motion";
import { duration, ease } from "../motion";

const REVEAL_STEP_S = 0.06;

/** Reveals the order ID one character at a time. The full ID is always readable by screen readers. */
export function OrderIdReveal({ id }: { id: string }) {
  const reduced = useReducedMotion();
  return (
    <span className="font-mono tracking-wide" aria-label={id}>
      {[...id].map((ch, i) => (
        <motion.span
          key={`${i}-${ch}`}
          aria-hidden="true"
          initial={reduced ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: duration.fast,
            ease: ease.out,
            delay: reduced ? 0 : 0.4 + i * REVEAL_STEP_S,
          }}
          className="inline-block"
        >
          {ch}
        </motion.span>
      ))}
    </span>
  );
}

/** Check mark that draws itself in. */
export function DrawCheck({ className }: { className?: string }) {
  const reduced = useReducedMotion();
  return (
    <svg
      viewBox="0 0 52 52"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <motion.circle
        cx="26"
        cy="26"
        r="23"
        stroke="currentColor"
        strokeWidth="3"
        initial={reduced ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: duration.slow, ease: ease.out }}
      />
      <motion.path
        d="M15 27 l8 8 l14 -16"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reduced ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{
          duration: duration.base,
          ease: ease.out,
          delay: duration.slow,
        }}
      />
    </svg>
  );
}
