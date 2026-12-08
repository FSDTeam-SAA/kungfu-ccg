import { calculatePayment } from "../pricing";
import type {
  BookingApi,
  Offer,
  Order,
  Quote,
  ShipmentPayload,
  VehicleType,
} from "../types";

// Mock backend used while the real endpoints are being built.
// Enable with NEXT_PUBLIC_BOOKING_MOCK=true.
//
// It models the business rules the real backend must implement:
//   1. When the visitor lands, a $100 offer starts with a 47-minute expiry
//      (server time). It is shown straight away as "You just scored $100".
//   2. Base cost comes from the Super Dispatch pricing API (faked below).
//   3. Customer price = base cost + MARKUP ($500). The cost and markup are
//      never sent to the browser; Super Dispatch orders use the cost.
//   4. The quote carries the same offer (same expiry, no restart). Claimed and
//      unexpired, it takes $100 off: e.g. $1,000 becomes $900.
//   5. The customer must book before the offer expires: an order created after
//      expiry is charged the full price.
//   6. Booking returns a QuickBooks hosted-payment URL. Here that is a mock
//      gateway page so the full round trip can be clicked through.

export const MARKUP = 500;
export const OFFER_AMOUNT = 100;
export const OFFER_MINUTES = 47;

const VEHICLE_BASE_COST: Record<VehicleType, number> = {
  sedan: 500,
  suv: 575,
  pickup: 650,
  van: 625,
  motorcycle: 400,
  other: 600,
};

/** PLACEHOLDER stand-in for the Super Dispatch API cost. */
export function mockApiCost(shipment: ShipmentPayload): number {
  switch (shipment.category) {
    case "vehicle": {
      let cost = VEHICLE_BASE_COST[shipment.vehicle.type];
      if (shipment.vehicle.trailerType === "enclosed") cost += 300;
      if (shipment.vehicle.condition === "non_running") cost += 150;
      return cost;
    }
    case "freight":
      return 650 + Math.ceil(shipment.freight.weightLbs / 500) * 50;
    case "heavy_equipment":
      return 1800 + Math.ceil(shipment.equipment.weightLbs / 1000) * 100;
  }
}

/** Offer length in seconds. Override for quick testing, e.g. 15. */
function offerSeconds(): number {
  const raw = Number(process.env.NEXT_PUBLIC_BOOKING_MOCK_OFFER_SECONDS);
  return Number.isFinite(raw) && raw > 0 ? raw : OFFER_MINUTES * 60;
}

const OFFERS_KEY = "ccg-booking-mock-offers";
const QUOTES_KEY = "ccg-booking-mock-quotes";
const ORDER_KEY = "ccg-booking-mock-order-";
const LATENCY_MS = 600;

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const randomId = (prefix: string) =>
  `${prefix}_${crypto.randomUUID().slice(0, 8)}`;

// Mock data lives in sessionStorage so refreshes and redirects keep it.
function readMap<T>(key: string): Record<string, T> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(sessionStorage.getItem(key) ?? "{}");
  } catch {
    return {};
  }
}

function writeEntry<T extends { id: string }>(key: string, value: T) {
  const all = readMap<T>(key);
  all[value.id] = value;
  sessionStorage.setItem(key, JSON.stringify(all));
}

const isExpired = (offer: Offer) =>
  new Date(offer.expiresAt).getTime() <= Date.now();

/** Server-side truth for an offer right now (expiry is time-based). */
function currentOffer(offerId: string | null): Offer | null {
  if (!offerId) return null;
  const offer = readMap<Offer>(OFFERS_KEY)[offerId];
  if (!offer) return null;
  if (offer.status !== "expired" && isExpired(offer)) {
    const expired: Offer = { ...offer, status: "expired" };
    writeEntry(OFFERS_KEY, expired);
    return expired;
  }
  return offer;
}

/** Quote total given its offer: only a claimed, live offer discounts it. */
const totalFor = (price: number, offer: Offer | null) =>
  offer?.status === "claimed" ? price - offer.amount : price;

function readOrder(orderId: string): Order | null {
  const raw = sessionStorage.getItem(`${ORDER_KEY}${orderId}`);
  return raw === null ? null : (JSON.parse(raw) as Order);
}

function writeOrder(order: Order) {
  sessionStorage.setItem(`${ORDER_KEY}${order.id}`, JSON.stringify(order));
}

export const mockBookingApi: BookingApi = {
  async startOffer() {
    await wait(LATENCY_MS / 3);
    const offer: Offer = {
      id: randomId("offer"),
      amount: OFFER_AMOUNT,
      expiresAt: new Date(Date.now() + offerSeconds() * 1000).toISOString(),
      status: "available",
    };
    writeEntry(OFFERS_KEY, offer);
    return offer;
  },

  async claimLandingOffer(offerId) {
    await wait(LATENCY_MS);
    const offer = currentOffer(offerId);
    if (!offer) throw new Error("Offer not found");
    if (offer.status !== "available") return offer;
    const claimed: Offer = { ...offer, status: "claimed" };
    writeEntry(OFFERS_KEY, claimed);
    return claimed;
  },

  async createQuote(input) {
    await wait(LATENCY_MS);
    const price = mockApiCost(input.shipment) + MARKUP;
    const offer = currentOffer(input.offerId);
    const quote: Quote = {
      id: randomId("quote"),
      category: input.shipment.category,
      currency: "USD",
      price,
      total: totalFor(price, offer),
      offer,
    };
    writeEntry(QUOTES_KEY, quote);
    return quote;
  },

  async claimOffer(quoteId) {
    await wait(LATENCY_MS);
    const quote = readMap<Quote>(QUOTES_KEY)[quoteId];
    if (!quote) throw new Error("Quote not found");
    let offer = currentOffer(quote.offer?.id ?? null);
    if (offer?.status === "available") {
      offer = { ...offer, status: "claimed" };
      writeEntry(OFFERS_KEY, offer);
    }
    const updated: Quote = { ...quote, offer, total: totalFor(quote.price, offer) };
    writeEntry(QUOTES_KEY, updated);
    return updated;
  },

  async createOrder(input) {
    await wait(LATENCY_MS);
    const stored = readMap<Quote>(QUOTES_KEY)[input.quoteId];
    if (!stored) throw new Error("Quote not found");
    // Re-check the offer now: booking after expiry pays the full price.
    const offer = currentOffer(stored.offer?.id ?? null);
    const orderTotal = totalFor(stored.price, offer);
    // Recompute from server data: never trust amounts from the client.
    const breakdown = calculatePayment(
      orderTotal,
      input.payment.plan,
      input.payment.advancePercent ?? 100,
    );
    const order: Order = {
      id: randomId("order"),
      status: "pending_payment",
      plan: breakdown.plan,
      total: breakdown.plan === "full" ? breakdown.fullPayAmount : orderTotal,
      amountPaid: 0,
      balanceDue: breakdown.dueToday + breakdown.remaining,
      currency: "USD",
    };
    writeOrder(order);
    sessionStorage.setItem(
      `${ORDER_KEY}${order.id}-due`,
      String(breakdown.dueToday),
    );
    return {
      id: order.id,
      paymentUrl: `/mock-gateway?orderId=${encodeURIComponent(order.id)}`,
    };
  },

  async getOrder(orderId) {
    await wait(LATENCY_MS);
    const order = readOrder(orderId);
    if (!order) throw new Error("Order not found");
    return order;
  },
};

// --- Mock gateway (stands in for the QuickBooks hosted payment page) -------

export function getMockCharge(
  orderId: string,
): { order: Order; dueToday: number } | null {
  const order = readOrder(orderId);
  const due = sessionStorage.getItem(`${ORDER_KEY}${orderId}-due`);
  return order && due !== null ? { order, dueToday: Number(due) } : null;
}

/** What the QuickBooks webhook would do on the backend. */
export function settleMockPayment(orderId: string, succeeded: boolean) {
  const charge = getMockCharge(orderId);
  if (!charge) return;
  const { order, dueToday } = charge;
  writeOrder(
    succeeded
      ? {
          ...order,
          status: "paid",
          amountPaid: dueToday,
          balanceDue: Math.round((order.total - dueToday) * 100) / 100,
        }
      : { ...order, status: "failed" },
  );
}
