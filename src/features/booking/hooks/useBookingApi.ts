"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { bookingApi } from "../api";
import {
  PAYMENT_POLL_INTERVAL_MS,
  PAYMENT_POLL_MAX_ATTEMPTS,
} from "../constants";
import type { CreateOrderInput, CreateQuoteInput } from "../types";

export function useStartOffer() {
  return useMutation({ mutationFn: () => bookingApi.startOffer() });
}

export function useClaimLandingOffer() {
  return useMutation({
    mutationFn: (offerId: string) => bookingApi.claimLandingOffer(offerId),
  });
}

export function useCreateQuote() {
  return useMutation({
    mutationFn: (input: CreateQuoteInput) => bookingApi.createQuote(input),
  });
}

export function useClaimOffer() {
  return useMutation({
    mutationFn: (quoteId: string) => bookingApi.claimOffer(quoteId),
  });
}

export function useCreateOrder() {
  return useMutation({
    mutationFn: (input: CreateOrderInput) => bookingApi.createOrder(input),
  });
}

/** Loads an order and keeps polling while payment is still being confirmed. */
export function useOrderStatus(orderId: string | null) {
  return useQuery({
    queryKey: ["booking-order", orderId],
    queryFn: () => bookingApi.getOrder(orderId as string),
    enabled: !!orderId,
    retry: 1,
    refetchInterval: (query) =>
      query.state.data?.status === "pending_payment" &&
      query.state.dataUpdateCount < PAYMENT_POLL_MAX_ATTEMPTS
        ? PAYMENT_POLL_INTERVAL_MS
        : false,
  });
}
