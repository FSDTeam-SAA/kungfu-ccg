import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { LAST_STEP } from "../constants";
import type {
  ContactFormValues,
  DetailsFormValues,
  SavedPayment,
  ShipmentFormValues,
} from "../schemas";
import type { Offer, Quote } from "../types";

// Booking flow state, owned by the booking feature. Persisted to
// sessionStorage so a refresh (or the round trip to the payment page) doesn't
// lose the customer's progress, but closing the tab starts fresh.

interface BookingData {
  step: number;
  shipment: ShipmentFormValues | null;
  contact: ContactFormValues | null;
  /** The $100 offer started when the visitor landed. */
  offer: Offer | null;
  /** First-load offer popup has been shown (claimed or closed). */
  offerIntroSeen: boolean;
  quote: Quote | null;
  /** Quote-step offer popup has been closed for the current quote. */
  offerDismissed: boolean;
  details: DetailsFormValues | null;
  payment: SavedPayment | null;
  orderId: string | null;
}

interface BookingActions {
  goTo: (step: number) => void;
  next: () => void;
  back: () => void;
  saveShipment: (values: ShipmentFormValues) => void;
  saveContact: (values: ContactFormValues) => void;
  setOffer: (offer: Offer) => void;
  markOfferIntroSeen: () => void;
  setQuote: (quote: Quote) => void;
  dismissOffer: () => void;
  /** Timer ran out: drop the discount locally (the backend enforces it too). */
  expireOffer: () => void;
  saveDetails: (values: DetailsFormValues) => void;
  savePayment: (values: SavedPayment) => void;
  setOrderId: (orderId: string) => void;
  reset: () => void;
}

export type BookingState = BookingData & BookingActions;

const initialData: BookingData = {
  step: 0,
  shipment: null,
  contact: null,
  offer: null,
  offerIntroSeen: false,
  quote: null,
  offerDismissed: false,
  details: null,
  payment: null,
  orderId: null,
};

const clampStep = (step: number) => Math.min(Math.max(step, 0), LAST_STEP);
const same = (a: unknown, b: unknown) =>
  JSON.stringify(a) === JSON.stringify(b);

export const useBookingStore = create<BookingState>()(
  persist(
    (set) => ({
      ...initialData,

      goTo: (step) => set({ step: clampStep(step) }),
      next: () => set((s) => ({ step: clampStep(s.step + 1) })),
      back: () => set((s) => ({ step: clampStep(s.step - 1) })),

      // Changing shipment or contact details invalidates the quote. Unchanged
      // data keeps it, so stepping Back → Next doesn't create a new quote
      // (and doesn't restart the offer timer).
      saveShipment: (values) =>
        set((s) =>
          same(s.shipment, values)
            ? {}
            : { shipment: values, quote: null, offerDismissed: false },
        ),
      // Contact doesn't affect the price, so the quote survives edits to it.
      saveContact: (values) => set({ contact: values }),

      setOffer: (offer) =>
        set((s) => ({
          offer,
          // Keep a quote carrying the same offer in step.
          quote:
            s.quote?.offer?.id === offer.id
              ? {
                  ...s.quote,
                  offer,
                  total:
                    offer.status === "claimed"
                      ? s.quote.price - offer.amount
                      : s.quote.price,
                }
              : s.quote,
        })),
      markOfferIntroSeen: () => set({ offerIntroSeen: true }),
      setQuote: (quote) =>
        set((s) => ({ quote, offer: quote.offer ?? s.offer })),
      dismissOffer: () => set({ offerDismissed: true }),
      expireOffer: () =>
        set((s) => {
          if (!s.offer || s.offer.status === "expired") return {};
          const offer: Offer = { ...s.offer, status: "expired" };
          const quote =
            s.quote && s.quote.offer?.id === offer.id
              ? { ...s.quote, offer, total: s.quote.price }
              : s.quote;
          return { offer, quote };
        }),
      saveDetails: (details) => set({ details }),
      savePayment: (payment) => set({ payment }),
      setOrderId: (orderId) => set({ orderId }),
      reset: () => set(initialData),
    }),
    {
      name: "ccg-booking",
      version: 5,
      // Older drafts had a different shape (5 steps, one vehicle): keep the
      // contact and offer, restart at step 1 of 3 without a saved shipment.
      migrate: (persisted) =>
        ({
          ...(persisted as object),
          step: 0,
          shipment: null,
          quote: null,
          details: null,
        }) as BookingData,
      storage: createJSONStorage(() => sessionStorage),
      // Hydrate manually after mount so server and first client render match.
      skipHydration: true,
      partialize: ({
        step,
        shipment,
        contact,
        offer,
        offerIntroSeen,
        quote,
        offerDismissed,
        details,
        payment,
        orderId,
      }) => ({
        step,
        shipment,
        contact,
        offer,
        offerIntroSeen,
        quote,
        offerDismissed,
        details,
        payment,
        orderId,
      }),
    },
  ),
);
