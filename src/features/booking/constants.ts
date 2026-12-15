import { bookingConfig } from "./config";

export const CATEGORIES = ["vehicle", "freight", "heavy_equipment"] as const;

export const CATEGORY_OPTIONS = [
  { value: "vehicle", label: "Vehicle", hint: "Most popular" },
  { value: "freight", label: "Freight", hint: "Goods & cargo" },
  { value: "heavy_equipment", label: "Heavy Equipment", hint: "Oversized" },
] as const;

export const BOOKING_STEPS = [
  { id: "vehicle", label: "Vehicle & route" },
  { id: "contact", label: "Schedule & contact" },
  { id: "payment", label: "Review & pay" },
] as const;

/** Categories offered now. Freight and heavy equipment return in a later phase. */
export const ENABLED_CATEGORIES: readonly (typeof CATEGORIES)[number][] = ["vehicle"];

export const LAST_STEP = BOOKING_STEPS.length - 1;

/** Vehicle types offered in the order form (Super Dispatch prices by type). */
export const VEHICLE_TYPES = [
  { value: "sedan", label: "Sedan / Coupe" },
  { value: "suv", label: "SUV / Crossover" },
  { value: "pickup", label: "Pickup truck" },
  { value: "van", label: "Van / Minivan" },
  { value: "motorcycle", label: "Motorcycle" },
  { value: "other", label: "Other" },
] as const;

export const YES_NO_OPTIONS = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
] as const;

export const LOCATION_TYPE_OPTIONS = [
  { value: "residential", label: "Residential" },
  { value: "commercial", label: "Commercial / Business" },
] as const;

export const TRAILER_OPTIONS = [
  { value: "open", label: "Open transport", hint: "Most cost-effective" },
  { value: "enclosed", label: "Enclosed transport", hint: "Extra protection" },
] as const;

export const CONDITION_OPTIONS = [
  { value: "running", label: "Running" },
  { value: "non_running", label: "Non-running" },
] as const;

export const EQUIPMENT_QUANTITY_OPTIONS = [
  { value: "single", label: "1 piece of heavy equipment" },
  { value: "multiple", label: "2 or more pieces" },
] as const;

export const US_STATES = [
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "DC", "FL", "GA", "HI", "ID",
  "IL", "IN", "IA", "KS", "KY", "LA", "ME", "MD", "MA", "MI", "MN", "MS", "MO",
  "MT", "NE", "NV", "NH", "NJ", "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA",
  "RI", "SC", "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY",
] as const;

// --- Payment options (PLACEHOLDER business rules — confirm with the client) ---

/** Discount for paying the whole order upfront. Value lives in config. */
export const FULL_PAY_DISCOUNT_RATE = bookingConfig.pricing.payInFullDiscountRate;
/** Lowest down payment the customer may pay; the balance is due at pickup. */
export const MIN_ADVANCE_PERCENT = bookingConfig.pricing.downPaymentPercent;
export const DEFAULT_ADVANCE_PERCENT = MIN_ADVANCE_PERCENT;

export const ADVANCE_PRESETS = [
  { percent: MIN_ADVANCE_PERCENT, label: "Down payment" },
  { percent: 50, label: "Half upfront" },
  { percent: 75, label: "Most upfront" },
] as const;

export const CARD_FEE_RATE = bookingConfig.pricing.cardFeeRate;

export const PAYMENT_METHODS = ["zelle", "venmo", "cashapp", "card"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

/** How often the confirmation page re-checks a pending payment, and for how long. */
export const PAYMENT_POLL_INTERVAL_MS = 3_000;
export const PAYMENT_POLL_MAX_ATTEMPTS = 40;
