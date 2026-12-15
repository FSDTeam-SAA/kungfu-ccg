import { cn } from "@/lib/utils";
import { bookingConfig } from "../config";
import type { Countdown } from "../hooks/useCountdown";

/**
 * Ring that depletes with the real server-side expiry (`countdown` comes from
 * the server timestamp). Turns urgent in the last minutes.
 */
export function CountdownRing({
  countdown,
  size = 72,
  className,
}: {
  countdown: Countdown;
  size?: number;
  className?: string;
}) {
  const totalMs = bookingConfig.offer.minutes * 60_000;
  const progress = Math.min(1, countdown.remainingMs / totalMs);
  const urgent =
    countdown.remainingMs <= bookingConfig.offer.urgentMinutes * 60_000;
  const stroke = 5;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;

  return (
    <div
      role="timer"
      aria-label={`${Number(countdown.minutes)} minutes ${Number(countdown.seconds)} seconds remaining`}
      className={cn("relative grid shrink-0 place-items-center", className)}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          className="stroke-current opacity-15"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - progress)}
          className={cn(
            "stroke-current transition-[stroke-dashoffset] duration-1000 ease-linear motion-reduce:transition-none",
            urgent ? "text-red-500" : "text-[#d4af37]",
          )}
        />
      </svg>
      <span
        aria-hidden="true"
        className={cn(
          "absolute font-mono text-sm font-semibold tabular-nums",
          urgent && "text-red-500",
        )}
      >
        {countdown.minutes}:{countdown.seconds}
      </span>
    </div>
  );
}
