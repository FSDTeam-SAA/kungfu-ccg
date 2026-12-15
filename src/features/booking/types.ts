import type { z } from "zod";
import type { CATEGORIES, VEHICLE_TYPES } from "./constants";
import type { ContactFormValues, DetailsFormValues } from "./schemas";
import type { PaymentPlan } from "./pricing";
import type {
  createOrderResponseSchema,
  offerSchema,
  orderSchema,
  quoteSchema,
} from "./api/booking.schemas";

export type Category = (typeof CATEGORIES)[number];
export type VehicleType = (typeof VEHICLE_TYPES)[number]["value"];

// --- Payloads sent to the backend -----------------------------------------

export interface RouteInfo {
  pickupLocation: string;
  deliveryLocation: string;
  availableDate: string; // yyyy-mm-dd
}

export interface VehicleShipment {
  category: "vehicle";
  route: RouteInfo;
  vehicle: {
    type: VehicleType;
    year: number;
    make: string;
    model: string;
    vin?: string;
    trailerType: "open" | "enclosed";
    condition: "running" | "non_running";
  };
}

export interface FreightShipment {
  category: "freight";
  route: RouteInfo;
  freight: {
    description: string;
    pieces: number;
    weightLbs: number;
    dimensions?: string;
    liftgate: boolean;
  };
}

export interface HeavyEquipmentShipment {
  category: "heavy_equipment";
  route: RouteInfo;
  equipment: {
    quantity: "single" | "multiple";
    type: string;
    makeModel: string;
    dimensions?: string;
    weightLbs: number;
    operable: boolean;
    loadingAssistPickup: boolean;
    unloadingAssistDelivery: boolean;
    specialInstructions?: string;
  };
}

export type ShipmentPayload =
  | VehicleShipment
  | FreightShipment
  | HeavyEquipmentShipment;

export interface CreateQuoteInput {
  shipment: ShipmentPayload;
  /** Not known yet when the price is shown early (step 1). */
  contact?: ContactFormValues;
  /** Offer started on landing; the backend attaches it to the quote. */
  offerId: string | null;
}

export interface BillingInfo {
  billingAddress: string;
  city: string;
  state: string;
  zip: string;
  country: "US";
}

export interface CreateOrderInput {
  quoteId: string;
  details: DetailsFormValues;
  billing: BillingInfo;
  /** The backend recomputes the amounts; these only say what was chosen. */
  payment: { plan: PaymentPlan; advancePercent: number | null };
  acceptTerms: true;
}

// --- Responses from the backend -------------------------------------------

export type Offer = z.infer<typeof offerSchema>;
export type Quote = z.infer<typeof quoteSchema>;
export type Order = z.infer<typeof orderSchema>;
export type CreateOrderResponse = z.infer<typeof createOrderResponseSchema>;

export interface BookingApi {
  /** Starts the 47-minute $100 offer when the visitor lands. */
  startOffer(): Promise<Offer>;
  /** Claims the offer before a quote exists (popup on first load). */
  claimLandingOffer(offerId: string): Promise<Offer>;
  createQuote(input: CreateQuoteInput): Promise<Quote>;
  /** Claims the offer attached to a quote (quote step). */
  claimOffer(quoteId: string): Promise<Quote>;
  createOrder(input: CreateOrderInput): Promise<CreateOrderResponse>;
  getOrder(orderId: string): Promise<Order>;
}
