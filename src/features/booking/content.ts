// PLACEHOLDER copy and media for the booking flow.
// Everything a non-developer might want to change lives here.

export const bookingContent = {
  hero: {
    // PLACEHOLDER copy. Keep claims true: no invented numbers or ratings.
    eyebrow: "Instant auto quote",
    titleStart: "Ship your car,",
    titleHighlight: "see your price in a minute",
    subtitle:
      "Enter your vehicle and route, get an instant quote, then book and pay online. No waiting for a callback.",
    cta: "Get my instant quote",
    offerPill: "$100 OFF your first shipment",
    phoneLead: "Prefer to talk? Call us at",
    from: "Pickup",
    to: "Delivery",
    benefits: [
      { title: "Instant price", body: "Shown as soon as you add your route" },
      { title: "Book & pay online", body: "Three short steps, no phone tag" },
      {
        title: "Door-to-door",
        body: "Our team confirms every detail by phone",
      },
    ],
  },
  videos: {
    // Drop real files into /public/videos and update these paths.
    intro: {
      src: "/videos/intro-placeholder.mp4",
      poster: "/images/car.jpg",
      label: "Watch: why customers ship with Car Carrier Group",
    },
    // Failed page: set a video here, or leave null for a simple message.
    failed: null as null | { src: string; poster: string; label: string },
    thankYou: {
      src: "/videos/thank-you-placeholder.mp4",
      poster: "/images/car.jpg",
      label: "A thank-you message from our team",
    },
  },
  steps: {
    shipment: {
      title: "Your vehicle",
      categoryLabel: "What are you shipping?",
      routeTitle: "Route",
      crossBorderTitle: "We can't quote this route online",
      crossBorderBody:
        "Instant quotes are for US locations only. For Canada or cross-border shipments, please contact us and we'll quote it by hand.",
      continue: "Continue to schedule & contact",
    },
    contact: {
      title: "Your contact details",
      description:
        "We'll use these details for your order and shipment updates.",
      smsConsent:
        "I consent to receive text messages about my order and shipment. Msg & data rates may apply. Reply STOP to opt out.",
      submit: "Continue to review & pay",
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
      advanceDescription:
        "Choose a percentage to pay upfront. Total order: {total}",
      customLabel: "Custom percentage",
      minimumNote: "Minimum {min}% required to confirm booking",
      progressTitle: "Payment Progress",
      progressDescription: "Your down payment today and the balance at pickup",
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
      acceptedMethods: ["Zelle", "Venmo", "Cash App", "Card"],
      methodTitle: "How would you like to pay?",
      methodDescription:
        "Zelle, Venmo and Cash App have no fee. Cards add a processing fee.",
      noFee: "No fee",
      cardFeeBadge: "{rate}% fee",
      payeeTitle: "Send your payment to",
      payeeNote:
        "After you place the order, we'll show these details again with your order number. Include the order number in the payment note.",
      cardAuthTitle: "Card payment authorization",
      // PLACEHOLDER legal text: must be reviewed by the business before launch.
      cardAuthText:
        "I authorize Car Carrier Group to charge the card I provide on the secure payment page for the amount shown, including the card processing fee. I understand this agreement is signed electronically and that it will be kept on file for this order.",
      cardAuthAccept:
        "I have read and agree to this card payment authorization",
      cardAuthSignature: "Type your full name as your signature",
      cardFeeLabel: "Card processing fee",
      redirectNoteTransfer:
        "You'll get the payment details and your order number on the next page. Our team confirms once your payment arrives.",
      placeOrder: "Place Order",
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
  pricePanel: {
    title: "Your price",
    totalLabel: "Order total",
    empty: "Add your vehicle and route to see your price.",
    retry: "Try again",
    saved: "You save {amount}",
    locked: "Offer locked in",
    lockedHint: "Book before the timer ends to keep it.",
    available: "$100 offer available",
    availableHint: "Claim it before the timer ends.",
    expand: "Show price details",
    collapse: "Hide price details",
  },
  offerLanding: {
    eyebrow: "Limited-time reward",
    title: "You just scored a discount on your car shipment",
    body: "$100 off every vehicle you ship. Claim it now, then get your instant quote in under a minute.",
    claim: "Claim Offer",
    skip: "Continue without claiming",
    // PLACEHOLDER presenter. Add an audio file to enable the voice line
    // ("You just scored a $100 discount"); it only plays after a click.
    presenter: {
      image: "/images/contact_woman_camera.png",
      alt: "Your Car Carrier Group guide",
      audioSrc: "" as string,
      audioLabel: "Play message",
      muteLabel: "Mute",
      unmuteLabel: "Unmute",
    },
  },
  pickupWindow: {
    title: "Pickup window",
    description: "How soon should the carrier pick up your vehicle?",
    standardTitle: "Standard",
    standardBody: "Pickup within {days} days",
    standardPrice: "Included",
    expediteTitle: "Expedite pickup",
    expediteBody: "Pickup within {days} days",
  },
  review: {
    title: "Review your order",
    description: "Check everything below. Use Edit to change anything.",
    edit: "Edit",
    vehicle: "Vehicle",
    route: "Route",
    schedule: "Pickup",
    contacts: "Contacts",
    pickupSpeedStandard: "Standard pickup (1–5 days)",
    pickupSpeedExpedite: "Expedite pickup (1–2 days)",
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
    balanceDue: "Balance due at pickup",
    pendingTitle: "Confirming your payment…",
    pendingBody:
      "This usually takes a few seconds. Please keep this page open.",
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
