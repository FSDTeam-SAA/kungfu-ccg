// Single typed source for business values and presentation switches used by
// the booking UI. PLACEHOLDERS until the client confirms (see open questions).
// The backend remains the authority for the offer, discount and prices: these
// values only drive display and defaults.

export const bookingConfig = {
  offer: {
    amountUsd: 100,
    /** First-visit offer window. The server timestamp is what counts. */
    minutes: 47,
    /** Window when a visitor returns. */
    reofferMinutes: 15,
    /** Last N minutes switch the timer to its urgent style. */
    urgentMinutes: 5,
  },
  pricing: {
    /** Pickup in 1–2 days instead of the standard 1–5. */
    expediteUsd: 300,
    /** Credit card fee, on what is charged today. CONFIRM with client: 3.5% or 4%. */
    cardFeeRate: 0.035,
    /** Minimum down payment; balance is due at pickup. CONFIRM: 30% or 20%. */
    downPaymentPercent: 30,
    /** Discount for paying the whole order upfront. CONFIRM with client. */
    payInFullDiscountRate: 0.02,
  },
  pickup: {
    standardDays: "1–5",
    expediteDays: "1–2",
  },
  /**
   * Google Places suggestions on address fields. OFF until a key is available:
   * set to true AND set NEXT_PUBLIC_GOOGLE_PLACES_API_KEY to enable. While off,
   * addresses are plain text inputs (same validation).
   */
  addressAutocomplete: false,
  /** Max vehicles per booking (primary + extras). */
  maxVehicles: 10,
  /** PLACEHOLDER payee details for no-fee transfers. Replace before launch. */
  payees: {
    zelle: { label: "Zelle", detail: "payments@example.com (placeholder)" },
    venmo: { label: "Venmo", detail: "@carcarriergroup (placeholder)" },
    cashapp: { label: "Cash App", detail: "$carcarriergroup (placeholder)" },
  },
  /** Where Canada and cross-border requests are sent. PLACEHOLDERS. */
  crossBorder: {
    email: "quotes@example.com",
    standardQuoteHref: "https://carcarriergroup.com/",
  },
  /** Where the price first appears: right after step 1 (recommended) or later. */
  priceVisibleFrom: "vehicle" as "vehicle" | "contact" | "review",
  /** Debounce before an automatic quote request once step 1 is valid. */
  autoQuoteDelayMs: 600,
  /** Query param used to give each step a history entry. */
  stepParam: "step",
} as const;
