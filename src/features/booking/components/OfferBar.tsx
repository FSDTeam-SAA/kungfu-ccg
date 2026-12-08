"use client";

import { CheckCircle2, Clock, Gift, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { bookingContent, fill } from "../content";
import { formatUsd } from "../format";
import type { Countdown } from "../hooks/useCountdown";
import type { Offer } from "../types";

const copy = bookingContent.offerBar;

/**
 * Always-visible limited-offer strip with the live 47-minute countdown, so
 * the urgency follows the customer through every step until they book.
 */
export function OfferBar({
  offer,
  countdown,
  live,
  claiming,
  onClaim,
}: {
  offer: Offer | null;
  countdown: Countdown;
  live: boolean;
  claiming: boolean;
  onClaim: () => void;
}) {
  if (!offer) return null;
  const amount = formatUsd(offer.amount);

  if (!live) {
    return (
      <p className="text-muted-foreground bg-muted rounded-md px-4 py-2 text-center text-sm">
        {fill(copy.expired, { amount })}
      </p>
    );
  }

  const claimed = offer.status === "claimed";

  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 rounded-md border px-4 py-3",
        "border-(--brand-success) bg-(--brand-success)/5",
      )}
    >
      <div className="flex items-center gap-3">
        {claimed ? (
          <CheckCircle2 className="size-6 shrink-0 text-(--brand-success)" />
        ) : (
          <Gift className="size-6 shrink-0 text-(--brand-success)" />
        )}
        <div>
          <p className="font-semibold text-(--brand-success)">
            {fill(claimed ? copy.claimed : copy.available, { amount })}
          </p>
          <p className="text-muted-foreground text-xs">
            {claimed ? copy.claimedHint : copy.availableHint}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-muted-foreground flex items-center gap-1 text-xs">
          <Clock className="size-3.5" />
          {bookingContent.offer.expiresIn}
        </span>
        <span
          role="timer"
          aria-label={`${Number(countdown.minutes)} minutes ${Number(countdown.seconds)} seconds remaining`}
          className="flex items-center gap-1 font-semibold"
        >
          <TimeBox value={countdown.minutes} />
          <span aria-hidden="true">:</span>
          <TimeBox value={countdown.seconds} />
        </span>
        {!claimed && (
          <Button size="sm" onClick={onClaim} disabled={claiming}>
            {claiming && <Loader2 className="animate-spin" />}
            {copy.claim}
          </Button>
        )}
      </div>
    </div>
  );
}

export function TimeBox({ value }: { value: string }) {
  return (
    <span
      aria-hidden="true"
      className="bg-primary text-primary-foreground min-w-8 rounded px-1.5 py-1 text-center font-mono text-sm tabular-nums"
    >
      {value}
    </span>
  );
}
