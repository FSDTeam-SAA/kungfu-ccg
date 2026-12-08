"use client";

import { useEffect, useRef } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { bookingContent } from "../content";
import { useBookingHydration } from "../hooks/useBookingHydration";
import {
  useClaim,
  useOfferCountdown,
  useStartOfferOnLanding,
} from "../hooks/useOffer";
import { useBookingStore, type BookingState } from "../store/booking.store";
import { BookingStepper } from "./BookingStepper";
import { OfferBar } from "./OfferBar";
import { OfferModal } from "./OfferModal";
import { VideoPanel } from "./VideoPanel";
import { ContactStep } from "./steps/ContactStep";
import { DetailsStep } from "./steps/DetailsStep";
import { QuoteStep } from "./steps/QuoteStep";
import { PaymentStep } from "./steps/PaymentStep";
import { ShipmentStep } from "./steps/ShipmentStep";

const STEP_COMPONENTS = [
  ShipmentStep,
  ContactStep,
  QuoteStep,
  DetailsStep,
  PaymentStep,
];

/** Steps shown next to the intro video (Figma "Forms Option 2" layout). */
const STEPS_WITH_VIDEO = new Set([0, 1]);

/**
 * The furthest step the saved data actually supports. Protects against a
 * stale or tampered sessionStorage step pointing past missing data.
 */
function reachableStep(s: BookingState): number {
  if (!s.shipment) return 0;
  if (!s.contact || !s.quote) return Math.min(s.step, 1);
  if (!s.details) return Math.min(s.step, 3);
  return s.step;
}

export function BookingFlow() {
  const hydrated = useBookingHydration();
  const step = useBookingStore(reachableStep);
  const storedStep = useBookingStore((s) => s.step);
  const goTo = useBookingStore((s) => s.goTo);
  const offerIntroSeen = useBookingStore((s) => s.offerIntroSeen);
  const markOfferIntroSeen = useBookingStore((s) => s.markOfferIntroSeen);
  const category = useBookingStore((s) => s.shipment?.category);
  const topRef = useRef<HTMLDivElement>(null);

  // Limited offer: starts on landing, one countdown for the whole flow, and
  // the discount is dropped if the timer runs out before booking.
  useStartOfferOnLanding(hydrated);
  const { offer, countdown, live } = useOfferCountdown(true);
  const { claim, claiming } = useClaim();

  useEffect(() => {
    if (hydrated && step !== storedStep) goTo(step);
  }, [hydrated, step, storedStep, goTo]);

  // Bring the new step into view, and move focus there for keyboard and
  // screen reader users. Skip the very first render.
  const firstRender = useRef(true);
  useEffect(() => {
    if (!hydrated) return;
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    topRef.current?.focus({ preventScroll: true });
  }, [step, hydrated]);

  if (!hydrated) {
    return (
      <div className="container mx-auto grid gap-6 py-10" aria-busy="true">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  const Step = STEP_COMPONENTS[step];
  // First-load popup (Figma Option 2). After the quote exists, the quote step
  // shows its own popup instead.
  const showIntroOffer =
    !offerIntroSeen && offer?.status === "available" && live && step < 2;
  const withVideo = STEPS_WITH_VIDEO.has(step);
  const video = bookingContent.videos.intro;

  return (
    <div className="container mx-auto grid gap-8 py-10">
      <div ref={topRef} tabIndex={-1} className="grid scroll-mt-6 gap-6 outline-none">
        <OfferBar
          offer={offer}
          countdown={countdown}
          live={live}
          claiming={claiming}
          onClaim={() => void claim()}
        />
        <BookingStepper current={step} />
      </div>

      <div
        className={
          withVideo
            ? "grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-start"
            : step === 4
              ? "w-full" // payment page uses the full width, as in Figma
              : "mx-auto w-full max-w-5xl"
        }
      >
        {withVideo && (
          <VideoPanel
            src={video.src}
            poster={video.poster}
            label={video.label}
            className="lg:sticky lg:top-6"
          />
        )}
        {/* key resets each step's form state when moving between steps */}
        <Step key={step} />
      </div>

      {offer && (
        <OfferModal
          open={showIntroOffer}
          amount={offer.amount}
          category={category}
          countdown={countdown}
          claiming={claiming}
          onClaim={async () => {
            await claim();
            markOfferIntroSeen();
          }}
          onDismiss={markOfferIntroSeen}
        />
      )}
    </div>
  );
}
