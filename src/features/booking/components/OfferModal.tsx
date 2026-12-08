"use client";

import { Clock, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { brandVars } from "@/components/layout/brand";
import { siteContent } from "@/components/layout/site-content";
import { bookingContent, fill } from "../content";
import { categoryLabel, formatUsd } from "../format";
import type { Countdown } from "../hooks/useCountdown";
import { TimeBox } from "./OfferBar";
import type { Category } from "../types";

const copy = bookingContent.offer;

interface OfferModalProps {
  open: boolean;
  amount: number;
  /** Unknown on first load, before the customer picks what they ship. */
  category?: Category;
  countdown: Countdown;
  claiming: boolean;
  onClaim: () => void;
  onDismiss: () => void;
}

/** Figma "Forms Option 2" limited-offer popup. */
export function OfferModal({
  open,
  amount,
  category,
  countdown,
  claiming,
  onClaim,
  onDismiss,
}: OfferModalProps) {
  const money = formatUsd(amount);

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onDismiss()}>
      {/* Dialogs portal outside the brand wrapper, so re-apply brand colours. */}
      <DialogContent
        style={brandVars}
        className="max-w-[20rem] gap-3 rounded-md p-5 sm:max-w-[20rem]"
      >
        {countdown.expired ? (
          <>
            <DialogTitle className="text-primary pr-6 text-lg">
              {copy.expiredTitle}
            </DialogTitle>
            <DialogDescription>
              {copy.expiredBody}{" "}
              <a href={siteContent.phoneHref} className="font-semibold underline">
                {siteContent.phoneDisplay}
              </a>
            </DialogDescription>
            <Button onClick={onDismiss}>Continue</Button>
          </>
        ) : (
          <>
            <p className="text-primary text-xs font-semibold tracking-wide uppercase">
              {copy.eyebrow}
            </p>
            <p className="text-sm font-semibold text-(--brand-success)">
              {fill(copy.scored, { amount: money })}
            </p>
            <div>
              <DialogTitle className="text-2xl leading-tight font-bold">
                {fill(copy.headline, { amount: money })}
              </DialogTitle>
              <DialogDescription className="text-xs">
                {fill(copy.subline, {
                  category: category ? categoryLabel(category).toLowerCase() : "",
                }).replace(/\s+/g, " ")}
              </DialogDescription>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-muted-foreground flex items-center gap-1.5 text-xs">
                <Clock className="size-3.5" />
                {copy.expiresIn}
              </span>
              <span
                className="flex items-center gap-1 font-semibold"
                role="timer"
                aria-label={`${Number(countdown.minutes)} minutes ${Number(countdown.seconds)} seconds remaining`}
              >
                <TimeBox value={countdown.minutes} />
                <span aria-hidden="true">:</span>
                <TimeBox value={countdown.seconds} />
              </span>
            </div>

            <Button onClick={onClaim} disabled={claiming} className="w-full">
              {claiming && <Loader2 className="animate-spin" />}
              {copy.claim}
            </Button>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
