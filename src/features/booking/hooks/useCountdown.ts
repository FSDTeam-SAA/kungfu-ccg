"use client";

import { useEffect, useRef, useState } from "react";

export interface Countdown {
  remainingMs: number;
  minutes: string;
  seconds: string;
  expired: boolean;
}

export function formatCountdown(remainingMs: number): Countdown {
  const clamped = Math.max(0, remainingMs);
  // Round down like a normal countdown: a fresh 47-minute offer reads 47:00.
  const totalSeconds = Math.floor(clamped / 1000);
  return {
    remainingMs: clamped,
    minutes: String(Math.floor(totalSeconds / 60)).padStart(2, "0"),
    seconds: String(totalSeconds % 60).padStart(2, "0"),
    expired: clamped === 0,
  };
}

/**
 * Counts down to a server-provided ISO timestamp. The server owns the expiry,
 * so refreshing the page or opening a new tab can't reset it.
 */
export function useCountdown(
  expiresAt: string | null | undefined,
  onExpire?: () => void,
): Countdown {
  const target = expiresAt ? new Date(expiresAt).getTime() : 0;
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!target) return;
    const tick = () => setNow(Date.now());
    // Refresh immediately when a new expiry arrives (e.g. the offer is created
    // after mount), then every second.
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [target]);

  const countdown = formatCountdown(target ? target - now : 0);

  const onExpireRef = useRef(onExpire);
  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  const firedFor = useRef<number | null>(null);
  useEffect(() => {
    if (target && countdown.expired && firedFor.current !== target) {
      firedFor.current = target;
      onExpireRef.current?.();
    }
  }, [target, countdown.expired]);

  return countdown;
}
