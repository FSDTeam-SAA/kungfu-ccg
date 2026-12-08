import { api } from "@/lib/api";
import type {
  BookingApi,
  CreateOrderInput,
  CreateQuoteInput,
} from "../types";
import {
  createOrderResponseSchema,
  offerSchema,
  orderSchema,
  quoteSchema,
} from "./booking.schemas";

// Real backend client. Endpoint contract:
//   POST /offers                    -> Offer   (visitor lands: start 47-min $100 offer)
//   POST /offers/:id/claim          -> Offer   (claimed from the first-load popup)
//   POST /quotes                    -> Quote   (Super Dispatch cost + $500, offer attached)
//   POST /quotes/:id/offer/claim    -> Quote   (claimed on the quote step)
//   POST /orders                    -> { id, paymentUrl }  (QuickBooks hosted payment URL)
//   GET  /orders/:id                -> Order

export const httpBookingApi: BookingApi = {
  async startOffer() {
    const res = await api.post<unknown>("/offers");
    return offerSchema.parse(res.data);
  },

  async claimLandingOffer(offerId: string) {
    const res = await api.post<unknown>(
      `/offers/${encodeURIComponent(offerId)}/claim`,
    );
    return offerSchema.parse(res.data);
  },

  async createQuote(input: CreateQuoteInput) {
    const res = await api.post<unknown>("/quotes", input);
    return quoteSchema.parse(res.data);
  },

  async claimOffer(quoteId: string) {
    const res = await api.post<unknown>(
      `/quotes/${encodeURIComponent(quoteId)}/offer/claim`,
    );
    return quoteSchema.parse(res.data);
  },

  async createOrder(input: CreateOrderInput) {
    const res = await api.post<unknown>("/orders", input);
    return createOrderResponseSchema.parse(res.data);
  },

  async getOrder(orderId: string) {
    const res = await api.get<unknown>(
      `/orders/${encodeURIComponent(orderId)}`,
    );
    return orderSchema.parse(res.data);
  },
};
