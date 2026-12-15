"use client";

import { animate, useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";
import { duration, ease } from "../motion";
import { formatUsd } from "../format";

/**
 * Counts to `value` by writing the text node directly (no re-render per
 * frame). Under reduced motion it just shows the value.
 */
export function AnimatedNumber({
  value,
  from,
  className,
}: {
  value: number;
  /** Start of the count (e.g. the undiscounted price). Defaults to the previous value. */
  from?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const prev = useRef(from ?? value);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const start = from ?? prev.current;
    prev.current = value;
    if (reduced || start === value) {
      el.textContent = formatUsd(value);
      return;
    }
    const controls = animate(start, value, {
      duration: duration.count,
      ease: ease.out,
      onUpdate: (v) => {
        el.textContent = formatUsd(Math.round(v));
      },
    });
    return () => controls.stop();
  }, [value, from, reduced]);

  return (
    <span ref={ref} className={className}>
      {formatUsd(value)}
    </span>
  );
}
