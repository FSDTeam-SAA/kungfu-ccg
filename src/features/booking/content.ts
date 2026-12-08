// PLACEHOLDER copy and media for the booking flow.
// Everything a non-developer might want to change lives here.

export const bookingContent = {
  hero: {
    title: "Book Your Shipment Today With Car Carrier Group",
    subtitle:
      "Fill out the form below to the best of your ability and we'll take it from there:",
    phoneLead: "Questions? Call us at",
  },
  videos: {
    // Drop real files into /public/videos and update these paths.
    intro: {
      src: "/videos/intro-placeholder.mp4",
      poster: "/images/car.jpg",
      label: "Watch: why customers ship with Car Carrier Group",
    },
    thankYou: {
      src: "/videos/thank-you-placeholder.mp4",
      poster: "/images/car.jpg",
      label: "A thank-you message from our team",
    },
  },
  steps: {
    shipment: {
      title: "Customer Order Form",
      categoryLabel: "What are you shipping?",
      routeTitle: "Pickup & Delivery",
    },
    contact: {
      title: "Customer Information",
      description: "We'll use these details for your order and shipment updates.",
      smsConsent:
        "I consent to receive text messages about my order and shipment. Msg & data rates may apply. Reply STOP to opt out.",
      submit: "See My Order Total",
    },
    quote: {
      title: "Your Order Total",
      description: "Includes door-to-door transport and insurance.",
      continue: "Continue to Pickup & Delivery",
    },
    details: {
      title: "Pickup & Delivery Details",
      description:
        "Tell us exactly where to pick up and drop off. Our team will confirm everything by phone.",
    },
    payment: {
      title: "Complete Your Payment",
      secureBadge: "Secure Checkout",
      optionTitle: "Choose Your Payment Option",
      optionDescription: "Select how you'd like to settle your shipment cost",
      fullTitle: "Pay Full Amount",
      fullDescription: "Complete your {total} payment in one go",
      installmentsTitle: "Pay in Installments",
      installmentsDescription: "Split into advance + remaining balance",
      advanceTitle: "Select Advance Payment",
      advanceDescription: "Choose a percentage to pay upfront. Total order: {total}",
      customLabel: "Custom percentage",
      minimumNote: "Minimum {min}% required to confirm booking",
      progressTitle: "Payment Progress",
      progressDescription: "Real-time view of your installment payments",
      progressBadge: "On Track",
      breakdownTitle: "Payment Breakdown",
      payNow: "Pay Now",
      payFullInstead: "Pay Full Instead",
      termsPrefix: "I agree to the",
      termsLink: "Terms of Service",
      termsHref: "#",
      redirectNote:
        "You'll be redirected to QuickBooks Payments to complete your payment securely.",
      gatewayName: "QuickBooks Payments",
      trustTitle: "Trusted Checkout",
      trustPoints: [
        "256-bit SSL encryption on every transaction",
        "Cancel free of charge up to 24h before pickup",
        "$100K cargo insurance included",
      ],
      acceptedMethodsLabel: "Accepted methods",
      acceptedMethods: ["VISA", "MC", "AMEX", "ACH"],
    },
  },
  offer: {
    eyebrow: "Limited offer",
    scored: "You just scored {amount}!",
    headline: "{amount} OFF",
    subline: "On your first {category} shipment",
    expiresIn: "Expires in",
    claim: "Claim Offer",
    bannerTitle: "You just scored {amount} off!",
    bannerBody: "Book before the timer runs out to keep your discount.",
    bannerClaim: "Claim Discount & Book Now",
    expiredTitle: "This offer has expired",
    expiredBody:
      "No problem — you can still book at your regular price, or call us to talk it through.",
  },
  offerBar: {
    available: "You just scored {amount} off your shipment!",
    availableHint: "Claim it before the timer runs out.",
    claimed: "{amount} discount claimed!",
    claimedHint: "Book before the timer runs out to keep it.",
    expired: "The {amount} limited offer has expired.",
    claim: "Claim Offer",
    expiredToast: "The limited offer has expired.",
    expiredToastClaimed:
      "Your $100 offer expired before booking, so it has been removed from your total.",
  },
  confirmation: {
    paidTitle: "Thank you for your order!",
    paidBody:
      "Someone from our team will call you shortly to review your order and confirm the details.",
    amountPaid: "Paid today",
    balanceDue: "Balance due on delivery",    pendingTitle: "Confirming your payment…",
    pendingBody: "This usually takes a few seconds. Please keep this page open.",
    failedTitle: "Your payment wasn't completed",
    failedBody:
      "Your booking details are saved. You can return to payment or call us for help.",
    missingTitle: "We couldn't find that order",
    missingBody: "Start a new order, or call us and we'll look it up for you.",
  },
  errors: {
    quote:
      "We couldn't calculate your order total right now. Please try again, or call us.",
    order:
      "We couldn't start your payment. Please try again, or call us to book by phone.",
  },
} as const;

/** Fills "{name}" placeholders in a content string. */
export function fill(
  template: string,
  values: Record<string, string | number>,
): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}
