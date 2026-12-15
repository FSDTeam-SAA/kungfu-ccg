import { useBookingStore } from "@/features/booking/store/booking.store";
import { emptyContact, emptyShipment } from "@/features/booking/schemas";
import type { Quote } from "@/features/booking/types";

const quote: Quote = {
  id: "quote_1",
  category: "vehicle",
  currency: "USD",
  price: 1000,
  total: 1000,
  offer: { id: "offer_1", amount: 100, expiresAt: "2030-01-01T12:47:00Z", status: "available" },
};

beforeEach(() => {
  sessionStorage.clear();
  useBookingStore.getState().reset();
});

test("step navigation stays within bounds", () => {
  const s = useBookingStore.getState();
  s.back();
  expect(useBookingStore.getState().step).toBe(0);
  s.goTo(99);
  // Three steps: vehicle & route, schedule & contact, review & pay.
  expect(useBookingStore.getState().step).toBe(2);
});

test("unchanged shipment keeps the quote; changed shipment clears it", () => {
  const s = useBookingStore.getState();
  s.saveShipment(emptyShipment);
  s.setQuote(quote);
  s.dismissOffer();

  s.saveShipment({ ...emptyShipment });
  expect(useBookingStore.getState().quote).toEqual(quote);

  s.saveShipment({ ...emptyShipment, pickupLocation: "Tampa, FL" });
  expect(useBookingStore.getState().quote).toBeNull();
  expect(useBookingStore.getState().offerDismissed).toBe(false);
});

test("changing contact details keeps the quote (contact doesn't affect the price)", () => {
  const s = useBookingStore.getState();
  s.saveContact(emptyContact);
  s.setQuote(quote);
  s.saveContact({ ...emptyContact, email: "new@example.com" });
  expect(useBookingStore.getState().quote).toEqual(quote);
  expect(useBookingStore.getState().contact?.email).toBe("new@example.com");
});

test("claiming the landing offer updates a quote carrying the same offer", () => {
  const s = useBookingStore.getState();
  s.setQuote(quote);
  expect(useBookingStore.getState().offer?.id).toBe("offer_1");
  s.setOffer({ ...quote.offer!, status: "claimed" });
  expect(useBookingStore.getState().quote).toMatchObject({ total: 900 });
});

test("when the timer runs out, the discount is removed", () => {
  const s = useBookingStore.getState();
  s.setQuote({ ...quote, total: 900, offer: { ...quote.offer!, status: "claimed" } });
  s.expireOffer();
  const state = useBookingStore.getState();
  expect(state.offer?.status).toBe("expired");
  expect(state.quote).toMatchObject({ total: 1000, offer: { status: "expired" } });
});

test("changing shipment keeps the landing offer (its timer doesn't restart)", () => {
  const s = useBookingStore.getState();
  s.saveShipment(emptyShipment);
  s.setQuote(quote);
  s.saveShipment({ ...emptyShipment, pickupLocation: "Tampa, FL" });
  expect(useBookingStore.getState().quote).toBeNull();
  expect(useBookingStore.getState().offer?.id).toBe("offer_1");
});

test("persists progress to sessionStorage", async () => {
  useBookingStore.getState().goTo(2);
  useBookingStore.getState().setQuote(quote);
  const saved = JSON.parse(sessionStorage.getItem("ccg-booking") ?? "{}");
  expect(saved.state).toMatchObject({ step: 2, quote: { id: "quote_1" } });
});
