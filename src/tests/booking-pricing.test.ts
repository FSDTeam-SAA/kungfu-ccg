import { calculatePayment, clampAdvancePercent } from "@/features/booking/pricing";
import {
  mockApiCost,
  mockBookingApi as api,
  MARKUP,
  OFFER_AMOUNT,
  settleMockPayment,
} from "@/features/booking/api/booking.mock";
import type { CreateOrderInput, VehicleShipment } from "@/features/booking/types";

describe("calculatePayment", () => {
  test("installments: down payment today, rest at pickup (Figma example)", () => {
    expect(calculatePayment(1000, "installments", 30)).toMatchObject({
      paidPercent: 30,
      dueToday: 300,
      remaining: 700,
      fullPayAmount: 980,
      fullPaySavings: 20,
    });
  });

  test("full payment applies the 2% saving", () => {
    expect(calculatePayment(900, "full", 30)).toMatchObject({
      paidPercent: 100,
      dueToday: 882,
      remaining: 0,
      fullPaySavings: 18,
    });
  });

  test("advance is clamped to the 30% down-payment minimum and rounded to cents", () => {
    expect(calculatePayment(999.99, "installments", 5)).toMatchObject({
      paidPercent: 30,
      dueToday: 300,
      remaining: 699.99,
    });
    expect(clampAdvancePercent(Number.NaN)).toBe(30);
    expect(clampAdvancePercent(250)).toBe(100);
  });

  test("Zelle, Venmo and Cash App have no fee; card adds 3.5% on today's amount", () => {
    for (const method of ["zelle", "venmo", "cashapp"] as const) {
      expect(calculatePayment(1000, "installments", 30, method)).toMatchObject({
        cardFee: 0,
        chargeToday: 300,
      });
    }
    expect(calculatePayment(1000, "installments", 30, "card")).toMatchObject({
      dueToday: 300,
      cardFee: 10.5,
      chargeToday: 310.5,
      remaining: 700,
    });
    // Pay in full: fee on the discounted amount.
    expect(calculatePayment(1000, "full", 30, "card")).toMatchObject({
      dueToday: 980,
      cardFee: 34.3,
      chargeToday: 1014.3,
    });
  });
});

// Mitchell's business rules, as the backend must implement them (the mock
// implements the same contract).
describe("pricing logic & urgency timer", () => {
  const shipment: VehicleShipment = {
    category: "vehicle",
    route: {
      pickupLocation: "Miami, FL",
      deliveryLocation: "Dallas, TX",
      availableDate: "2030-01-01",
    },
    vehicle: {
      type: "sedan",
      year: 2021,
      make: "Toyota",
      model: "Camry",
      trailerType: "open",
      condition: "running",
    },
  };
  const contact = {
    firstName: "Emily",
    lastName: "Smith",
    email: "emily@example.com",
    phone: "5555551234",
    smsConsent: false,
  };
  const orderInput = (quoteId: string): CreateOrderInput => ({
    quoteId,
    details: {} as never,
    billing: {
      billingAddress: "1 Main St",
      city: "Austin",
      state: "TX",
      zip: "73301",
      country: "US",
    },
    payment: { plan: "installments", advancePercent: 30 },
    acceptTerms: true,
  });
  const minutes = (n: number) => n * 60_000;

  beforeEach(() => {
    sessionStorage.clear();
    jest.useFakeTimers({ advanceTimers: true });
    jest.setSystemTime(new Date("2030-01-01T12:00:00Z"));
  });
  afterEach(() => jest.useRealTimers());

  test("on landing: a $100 offer starts with a 47-minute countdown", async () => {
    const offer = await api.startOffer();
    expect(offer).toMatchObject({ amount: OFFER_AMOUNT, status: "available" });
    const left = new Date(offer.expiresAt).getTime() - Date.now();
    expect(Math.round(left / 60_000)).toBe(47);
  });

  test("quote = Super Dispatch cost + $500 markup", async () => {
    const quote = await api.createQuote({ shipment, contact, offerId: null });
    expect(quote.price).toBe(mockApiCost(shipment) + MARKUP);
    expect(quote.price).toBe(1000); // open, running sedan
    // The cost itself is never sent to the browser.
    expect(Object.keys(quote)).not.toContain("cost");
  });

  test("the quote keeps the landing offer's expiry (timer doesn't restart)", async () => {
    const offer = await api.startOffer();
    jest.setSystemTime(Date.now() + minutes(10));
    const quote = await api.createQuote({ shipment, contact, offerId: offer.id });
    expect(quote.offer?.expiresAt).toBe(offer.expiresAt);
  });

  test("$1,000 becomes $900 when the offer is claimed on the quote", async () => {
    const offer = await api.startOffer();
    const quote = await api.createQuote({ shipment, contact, offerId: offer.id });
    expect(quote).toMatchObject({ price: 1000, total: 1000 });
    const claimed = await api.claimOffer(quote.id);
    expect(claimed).toMatchObject({ price: 1000, total: 900 });
    expect(claimed.offer?.status).toBe("claimed");
  });

  test("claiming from the first-load popup carries into the quote", async () => {
    const offer = await api.claimLandingOffer((await api.startOffer()).id);
    expect(offer.status).toBe("claimed");
    const quote = await api.createQuote({ shipment, contact, offerId: offer.id });
    expect(quote).toMatchObject({ price: 1000, total: 900 });
  });

  test("an expired offer can't be claimed", async () => {
    const offer = await api.startOffer();
    const quote = await api.createQuote({ shipment, contact, offerId: offer.id });
    jest.setSystemTime(Date.now() + minutes(48));
    const result = await api.claimOffer(quote.id);
    expect(result).toMatchObject({ total: 1000 });
    expect(result.offer?.status).toBe("expired");
  });

  test("booking before expiry keeps the discount; QuickBooks payment completes it", async () => {
    const offer = await api.claimLandingOffer((await api.startOffer()).id);
    const quote = await api.createQuote({ shipment, contact, offerId: offer.id });
    jest.setSystemTime(Date.now() + minutes(30));

    const { id, paymentUrl } = await api.createOrder(orderInput(quote.id));
    // Sent to the payment gateway (mock stand-in for QuickBooks).
    expect(paymentUrl).toBe(`/mock-gateway?orderId=${id}`);
    expect(await api.getOrder(id)).toMatchObject({
      status: "pending_payment",
      total: 900,
      amountPaid: 0,
    });

    settleMockPayment(id, true); // what the QuickBooks webhook reports
    expect(await api.getOrder(id)).toMatchObject({
      status: "paid",
      total: 900,
      amountPaid: 270,
      balanceDue: 630,
    });
  });

  test("booking after the 47 minutes pays the full price", async () => {
    const offer = await api.claimLandingOffer((await api.startOffer()).id);
    const quote = await api.createQuote({ shipment, contact, offerId: offer.id });
    expect(quote.total).toBe(900);
    jest.setSystemTime(Date.now() + minutes(47) + 1000);

    const { id } = await api.createOrder(orderInput(quote.id));
    expect(await api.getOrder(id)).toMatchObject({ total: 1000 });
  });

  test("a failed payment is reported as failed", async () => {
    const quote = await api.createQuote({ shipment, contact, offerId: null });
    const { id } = await api.createOrder(orderInput(quote.id));
    settleMockPayment(id, false);
    expect((await api.getOrder(id)).status).toBe("failed");
  });
});
