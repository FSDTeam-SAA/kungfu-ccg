"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { bookingContent, fill } from "../../content";
import { formatUsd } from "../../format";
import { useClaim, useOfferCountdown } from "../../hooks/useOffer";
import { useBookingStore } from "../../store/booking.store";
import { OfferModal } from "../OfferModal";
import { OrderSummary } from "../OrderSummary";
import { StepCard } from "../StepCard";

const copy = bookingContent.steps.quote;
const offerCopy = bookingContent.offer;

export function QuoteStep() {
  const quote = useBookingStore((s) => s.quote);
  const shipment = useBookingStore((s) => s.shipment);
  const offerDismissed = useBookingStore((s) => s.offerDismissed);
  const dismissOffer = useBookingStore((s) => s.dismissOffer);
  const back = useBookingStore((s) => s.back);
  const next = useBookingStore((s) => s.next);
  const { claim, claiming } = useClaim();

  // Same offer and countdown as the bar above: started on landing.
  const { countdown, live } = useOfferCountdown();
  const offer = quote?.offer ?? null;
  const claimable = offer?.status === "available" && live;

  // If the offer wasn't claimed on landing, show it again now that the
  // customer has a price ("You just scored $100"). Once per quote.
  const [modalOpen, setModalOpen] = useState(!offerDismissed && claimable);

  if (!quote || !shipment) {
    // Shouldn't happen (BookingFlow guards it), but never render a blank step.
    return (
      <StepCard title={copy.title}>
        <p>Your order total is no longer available. Please go back and try again.</p>
        <Button onClick={back}>Back</Button>
      </StepCard>
    );
  }

  const handleClaim = async () => {
    const result = await claim();
    setModalOpen(false);
    dismissOffer();
    if (result?.status === "claimed") next();
  };

  const handleDismiss = () => {
    setModalOpen(false);
    dismissOffer();
  };

  const claimed = offer?.status === "claimed" && live;

  return (
    <div className="grid gap-6">
      <StepCard title={copy.title} description={copy.description}>
        <div>
          <p className="text-muted-foreground text-sm">Order total</p>
          {claimed ? (
            <p className="flex items-baseline gap-3">
              <span className="text-muted-foreground text-xl line-through">
                {formatUsd(quote.price)}
              </span>
              <span className="text-primary text-4xl font-bold">
                {formatUsd(quote.total)}
              </span>
            </p>
          ) : (
            <p className="text-primary text-4xl font-bold">
              {formatUsd(quote.total)}
            </p>
          )}
        </div>

        {offer && (claimable || claimed) && (
          <div className="border-(--brand-success) bg-(--brand-success)/5 grid gap-3 rounded-md border p-4 sm:grid-cols-[1fr_auto] sm:items-center">
            <div className="grid gap-1">
              <p className="font-semibold text-(--brand-success)">
                {fill(offerCopy.scored, { amount: formatUsd(offer.amount) })}
              </p>
              {/* The calculation, e.g. $1,000 − $100 = $900 */}
              <p className="text-sm">
                {formatUsd(quote.price)} − {formatUsd(offer.amount)} ={" "}
                <strong>{formatUsd(quote.price - offer.amount)}</strong>
                {claimed && " · Discount applied"}
              </p>
              <p className="text-muted-foreground flex items-center gap-1 text-sm">
                <Clock className="size-3.5" />
                {claimed ? "Book within" : offerCopy.expiresIn}{" "}
                <span className="text-destructive font-mono font-semibold tabular-nums">
                  {countdown.minutes}:{countdown.seconds}
                </span>
                {claimed && " to keep your discount"}
              </p>
            </div>
            {claimable && (
              <Button onClick={handleClaim} disabled={claiming}>
                {offerCopy.bannerClaim}
              </Button>
            )}
          </div>
        )}
      </StepCard>

      <OrderSummary quote={quote} shipment={shipment} />

      <div className="flex items-center justify-between gap-4">
        <Button variant="outline" size="lg" className="min-w-28" onClick={back}>
          <ArrowLeft />
          Back
        </Button>
        <Button size="lg" className="min-w-36" onClick={next}>
          {copy.continue}
          <ArrowRight />
        </Button>
      </div>

      {offer && (
        <OfferModal
          open={modalOpen && claimable}
          amount={offer.amount}
          category={quote.category}
          countdown={countdown}
          claiming={claiming}
          onClaim={handleClaim}
          onDismiss={handleDismiss}
        />
      )}
    </div>
  );
}
