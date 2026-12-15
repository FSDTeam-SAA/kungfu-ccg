"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, ChevronUp, Gift, RotateCw } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { siteContent } from "@/components/layout/site-content";
import { cn } from "@/lib/utils";
import { bookingContent, fill } from "../content";
import { formatUsd } from "../format";
import type { Countdown } from "../hooks/useCountdown";
import { duration, ease } from "../motion";
import type { Offer, Quote } from "../types";
import { AnimatedNumber } from "./AnimatedNumber";
import { CountdownRing } from "./CountdownRing";

export interface PriceState {
  quote: Quote | null;
  loading: boolean;
  failed: boolean;
  retry: () => void;
  offer: Offer | null;
  countdown: Countdown;
  live: boolean;
}

const copy = bookingContent.pricePanel;

function Details({ p }: { p: PriceState }) {
  const reduced = useReducedMotion();
  const claimed = p.offer?.status === "claimed" && p.live;

  return (
    <div className="grid gap-4">
      {/* Screen readers hear price changes without focus moving. */}
      <p className="sr-only" role="status" aria-live="polite">
        {p.quote ? `Your total is ${formatUsd(p.quote.total)}` : ""}
      </p>

      {!p.quote && !p.loading && !p.failed && (
        <p className="text-muted-foreground text-sm">{copy.empty}</p>
      )}

      {p.loading && (
        <div className="grid gap-2" aria-busy="true">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-10 w-40" />
          <Skeleton className="h-4 w-32" />
        </div>
      )}

      {p.failed && (
        <div role="alert" className="grid gap-2 text-sm">
          <p className="text-destructive">{bookingContent.errors.quote}</p>
          <div className="flex flex-wrap items-center gap-3">
            <Button type="button" size="sm" variant="outline" onClick={p.retry}>
              <RotateCw />
              {copy.retry}
            </Button>
            <a href={siteContent.phoneHref} className="font-semibold underline">
              {siteContent.phoneDisplay}
            </a>
          </div>
        </div>
      )}

      {p.quote && (
        <div>
          <p className="text-muted-foreground text-xs">{copy.totalLabel}</p>
          {claimed && (
            <motion.p
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-muted-foreground text-lg line-through"
            >
              {formatUsd(p.quote.price)}
            </motion.p>
          )}
          <AnimatedNumber
            value={p.quote.total}
            from={claimed ? p.quote.price : undefined}
            className="text-primary text-4xl font-bold tabular-nums"
          />
          {claimed && p.offer && (
            <p className="mt-1 text-sm font-medium text-(--brand-success)">
              {fill(copy.saved, { amount: formatUsd(p.offer.amount) })}
            </p>
          )}
        </div>
      )}

      {p.offer && p.live && (
        <motion.div
          layoutId={reduced ? undefined : "offer-card"}
          transition={{ duration: duration.slow, ease: ease.out }}
          className="flex items-center gap-3 rounded-md border border-[#d4af37]/40 bg-[#d4af37]/10 p-3"
        >
          <CountdownRing countdown={p.countdown} size={52} />
          <div className="grid gap-0.5 text-sm">
            <p className="flex items-center gap-1.5 font-semibold">
              {claimed ? (
                <CheckCircle2 className="size-4 text-(--brand-success)" />
              ) : (
                <Gift className="size-4" />
              )}
              {claimed ? copy.locked : copy.available}
            </p>
            <p className="text-muted-foreground text-xs">
              {claimed ? copy.lockedHint : copy.availableHint}
            </p>
          </div>
        </motion.div>
      )}
    </div>
  );
}

/** Desktop: sticky side panel. */
export function PricePanel({ price }: { price: PriceState }) {
  return (
    <aside
      aria-label={copy.title}
      className="hidden rounded-lg border bg-white p-5 shadow-sm lg:block"
    >
      <h3 className="text-primary mb-3 text-lg font-semibold">{copy.title}</h3>
      <Details p={price} />
    </aside>
  );
}

/** Mobile: collapsible bar pinned to the bottom. */
export function PriceBar({ price }: { price: PriceState }) {
  const [open, setOpen] = useState(false);
  const total = price.quote?.total;

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-white shadow-[0_-4px_16px_rgba(0,0,0,0.08)] lg:hidden">
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="details"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: duration.base, ease: ease.out }}
            className="overflow-hidden px-4"
          >
            <div className="py-4">
              <Details p={price} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex min-h-14 w-full items-center justify-between gap-3 px-4 py-2"
      >
        <span className="text-left">
          <span className="text-muted-foreground block text-xs">
            {copy.totalLabel}
          </span>
          <span className="text-primary text-xl font-bold tabular-nums">
            {price.loading ? "…" : total != null ? formatUsd(total) : "—"}
          </span>
        </span>
        <span className="flex items-center gap-3">
          {price.offer && price.live && (
            <span className="font-mono text-sm font-semibold tabular-nums">
              {price.countdown.minutes}:{price.countdown.seconds}
            </span>
          )}
          <ChevronUp
            className={cn("size-5 transition-transform", open && "rotate-180")}
            aria-hidden="true"
          />
          <span className="sr-only">{open ? copy.collapse : copy.expand}</span>
        </span>
      </button>
    </div>
  );
}
