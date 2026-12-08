export const CATEGORIES = ["vehicle", "freight", "heavy_equipment"] as const;

export const CATEGORY_OPTIONS = [
  { value: "vehicle", label: "Vehicle", hint: "Most popular" },
  { value: "freight", label: "Freight", hint: "Goods & cargo" },
  { value: "heavy_equipment", label: "Heavy Equipment", hint: "Oversized" },
] as const;

export const BOOKING_STEPS = [
  { id: "shipment", label: "Order Details" },
  { id: "contact", label: "Customer Info" },
  { id: "quote", label: "Order Total" },
  { id: "details", label: "Pickup & Delivery" },
  { id: "payment", label: "Payment" },
] as const;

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

/** Discount for paying the whole order upfront (Figma: "Save 2%"). */
export const FULL_PAY_DISCOUNT_RATE = 0.02;
/** Lowest advance the customer may pay to confirm a booking. */
export const MIN_ADVANCE_PERCENT = 20;
export const DEFAULT_ADVANCE_PERCENT = 30;

export const ADVANCE_PRESETS = [
  { percent: 20, label: "Minimum" },
  { percent: 30, label: "Recommended" },
  { percent: 50, label: "Half upfront" },
] as const;

/** How often the confirmation page re-checks a pending payment, and for how long. */
export const PAYMENT_POLL_INTERVAL_MS = 3_000;
export const PAYMENT_POLL_MAX_ATTEMPTS = 40;
