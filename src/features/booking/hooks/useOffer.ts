"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { bookingContent, fill } from "../content";
import { formatUsd } from "../format";
import { useBookingStore } from "../store/booking.store";
import type { Offer } from "../types";
import {
  useClaimLandingOffer,
  useClaimOffer,
  useStartOffer,
} from "./useBookingApi";
import { useCountdown, type Countdown } from "./useCountdown";

/**
 * Starts the $100 / 47-minute offer as soon as the visitor lands (once per
 * session). Call only after the store has hydrated.
 */
export function useStartOfferOnLanding(hydrated: boolean) {
  const offer = useBookingStore((s) => s.offer);
  const setOffer = useBookingStore((s) => s.setOffer);
  const startOffer = useStartOffer();
  const requested = useRef(false);

  useEffect(() => {
    if (!hydrated || offer || requested.current) return;
    requested.current = true; // StrictMode runs effects twice in dev
    startOffer.mutate(undefined, {
      onSuccess: setOffer,
      // No offer is not fatal: the customer can still get a quote and book.
      onError: () => {
        requested.current = false;
      },
    });
  }, [hydrated, offer, setOffer, startOffer]);
}

export interface OfferState {
  offer: Offer | null;
  countdown: Countdown;
  /** Offer is claimable or claimed, and the timer hasn't run out. */
  live: boolean;
}

/**
 * The single countdown for the offer. Mount once (BookingFlow) with
 * `enforceExpiry` so the discount is dropped the moment the timer ends.
 */
export function useOfferCountdown(enforceExpiry = false): OfferState {
  const offer = useBookingStore((s) => s.offer);
  const expireOffer = useBookingStore((s) => s.expireOffer);
  const active = offer && offer.status !== "expired";

  const countdown = useCountdown(active ? offer.expiresAt : null, () => {
    if (!enforceExpiry) return;
    const hadDiscount = useBookingStore.getState().offer?.status === "claimed";
    expireOffer();
    toast.warning(
      hadDiscount
        ? bookingContent.offerBar.expiredToastClaimed
        : bookingContent.offerBar.expiredToast,
    );
  });

  return { offer, countdown, live: !!active && !countdown.expired };
}

/** Claims the offer: on the quote if one exists, otherwise the landing offer. */
export function useClaim() {
  const setOffer = useBookingStore((s) => s.setOffer);
  const setQuote = useBookingStore((s) => s.setQuote);
  const claimQuote = useClaimOffer();
  const claimLanding = useClaimLandingOffer();

  const claim = async (): Promise<Offer | null> => {
    const { quote, offer } = useBookingStore.getState();
    try {
      let result: Offer | null = null;
      if (quote?.offer) {
        const updated = await claimQuote.mutateAsync(quote.id);
        setQuote(updated);
        result = updated.offer;
      } else if (offer) {
        result = await claimLanding.mutateAsync(offer.id);
        setOffer(result);
      }
      if (result?.status === "claimed") {
        toast.success(
          fill(bookingContent.offer.scored, {
            amount: formatUsd(result.amount),
          }),
        );
      } else {
        toast.error(bookingContent.offer.expiredTitle);
      }
      return result;
    } catch {
      toast.error("We couldn't apply the discount. Please try again.");
      return null;
    }
  };

  return { claim, claiming: claimQuote.isPending || claimLanding.isPending };
}
