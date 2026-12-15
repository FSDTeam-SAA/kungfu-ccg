import {
  CARD_FEE_RATE,
  FULL_PAY_DISCOUNT_RATE,
  MIN_ADVANCE_PERCENT,
  type PaymentMethod,
} from "./constants";

// Display-side payment maths for the "Complete Your Payment" page.
// The backend must recompute these from the quote; the frontend never decides
// what is charged, it only shows the customer what to expect.

export type PaymentPlan = "full" | "installments";

export interface PaymentBreakdown {
  plan: PaymentPlan;
  /** Order total after any claimed offer (quote.total). */
  orderTotal: number;
  /** Percent of the order covered by today's payment (100 when paying in full). */
  paidPercent: number;
  /** Applied to the order today (before any card fee). */
  dueToday: number;
  /** Card fee on today's amount; 0 for Zelle, Venmo and Cash App. */
  cardFee: number;
  /** What the customer actually pays today: dueToday + cardFee. */
  chargeToday: number;
  /** Left to pay on delivery. */
  remaining: number;
  /** What paying in full would cost, and how much that saves. */
  fullPayAmount: number;
  fullPaySavings: number;
}

const cents = (n: number) => Math.round(n * 100) / 100;

/** Clamp a user-entered advance percentage into the allowed range. */
export function clampAdvancePercent(percent: number): number {
  if (!Number.isFinite(percent)) return MIN_ADVANCE_PERCENT;
  return Math.min(100, Math.max(MIN_ADVANCE_PERCENT, Math.round(percent)));
}

export function calculatePayment(
  orderTotal: number,
  plan: PaymentPlan,
  advancePercent: number,
  method: PaymentMethod = "zelle",
): PaymentBreakdown {
  const feeOn = (amount: number) =>
    method === "card" ? cents(amount * CARD_FEE_RATE) : 0;
  const fullPaySavings = cents(orderTotal * FULL_PAY_DISCOUNT_RATE);
  const fullPayAmount = cents(orderTotal - fullPaySavings);

  if (plan === "full") {
    return {
      plan,
      orderTotal,
      paidPercent: 100,
      dueToday: fullPayAmount,
      cardFee: feeOn(fullPayAmount),
      chargeToday: cents(fullPayAmount + feeOn(fullPayAmount)),
      remaining: 0,
      fullPayAmount,
      fullPaySavings,
    };
  }

  const percent = clampAdvancePercent(advancePercent);
  const dueToday = cents((orderTotal * percent) / 100);
  return {
    plan,
    orderTotal,
    paidPercent: percent,
    dueToday,
    cardFee: feeOn(dueToday),
    chargeToday: cents(dueToday + feeOn(dueToday)),
    remaining: cents(orderTotal - dueToday),
    fullPayAmount,
    fullPaySavings,
  };
}
