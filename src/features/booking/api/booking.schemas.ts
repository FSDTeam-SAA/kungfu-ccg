import { z } from "zod";
import { CATEGORIES } from "../constants";

// Runtime checks for everything the backend sends back. If the backend
// contract changes, these fail loudly at the boundary instead of in the UI.

/**
 * The $100 limited offer. Created by the backend when the visitor lands
 * (POST /offers) and expires 47 minutes later, server time. The quote carries
 * the same offer, so the countdown never restarts.
 */
export const offerSchema = z.object({
  id: z.string().min(1),
  amount: z.number().nonnegative(),
  expiresAt: z.iso.datetime({ offset: true }),
  status: z.enum(["available", "claimed", "expired"]),
});

export const quoteSchema = z.object({
  id: z.string().min(1),
  category: z.enum(CATEGORIES),
  currency: z.literal("USD"),
  /** Full customer price (already includes markup), before any offer. */
  price: z.number().nonnegative(),
  /** Amount the customer will pay: price minus a claimed offer. */
  total: z.number().nonnegative(),
  offer: offerSchema.nullable(),
});

export const createOrderResponseSchema = z.object({
  id: z.string().min(1),
  paymentUrl: z.string().min(1),
});

export const orderSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["pending_payment", "paid", "cancelled", "failed"]),
  plan: z.enum(["full", "installments"]),
  /** Order total the customer owes overall (after offer / pay-in-full saving). */
  total: z.number().nonnegative(),
  /** Charged at checkout. */
  amountPaid: z.number().nonnegative(),
  /** Still owed, due on delivery. */
  balanceDue: z.number().nonnegative(),
  currency: z.literal("USD"),
});
