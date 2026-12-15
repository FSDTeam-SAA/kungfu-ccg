"use client";

import { useEffect, useState } from "react";
import { bookingConfig } from "../config";
import { toShipmentPayload } from "../payload";
import { useBookingStore } from "../store/booking.store";
import { useCreateQuote } from "./useBookingApi";

/**
 * Requests the price as soon as the saved shipment is complete (step 1), and
 * again whenever it changes. Exposes loading / failed / retry so the UI never
 * shows a spinner-only wait. The backend computes the price.
 */
export function useAutoQuote(enabled: boolean) {
  const shipment = useBookingStore((s) => s.shipment);
  const quote = useBookingStore((s) => s.quote);
  const setQuote = useBookingStore((s) => s.setQuote);
  const { mutateAsync } = useCreateQuote();
  // Which shipment last failed; clears on retry or when the shipment changes.
  const [failedFor, setFailedFor] = useState<unknown>(null);

  const failed = !!shipment && failedFor === shipment;

  useEffect(() => {
    if (!enabled || !shipment || quote || failedFor === shipment) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const next = await mutateAsync({
          shipment: toShipmentPayload(shipment),
          offerId: useBookingStore.getState().offer?.id ?? null,
        });
        // Ignore a stale answer if the customer edited the route meanwhile.
        if (cancelled || useBookingStore.getState().shipment !== shipment)
          return;
        setQuote(next);
      } catch {
        if (!cancelled) setFailedFor(shipment);
      }
    }, bookingConfig.autoQuoteDelayMs);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [enabled, shipment, quote, failedFor, mutateAsync, setQuote]);

  return {
    loading: !!shipment && !quote && !failed,
    failed,
    retry: () => setFailedFor(null),
  };
}
