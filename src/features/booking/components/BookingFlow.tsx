"use client";

import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useReducedMotion,
} from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { bookingConfig } from "../config";
import { bookingContent } from "../content";
import { useAutoQuote } from "../hooks/useAutoQuote";
import { useBookingHydration } from "../hooks/useBookingHydration";
import {
  useClaim,
  useOfferCountdown,
  useStartOfferOnLanding,
} from "../hooks/useOffer";
import { duration, ease, stepVariants, stepVariantsReduced } from "../motion";
import { useBookingStore, type BookingState } from "../store/booking.store";
import { BookingStepper } from "./BookingStepper";
import { OfferBar } from "./OfferBar";
import { OfferLanding } from "./OfferLanding";
import { PriceBar, PricePanel, type PriceState } from "./PricePanel";
import { staggerParent } from "./StepCard";
import { VideoPanel } from "./VideoPanel";
import { ContactDetailsStep } from "./steps/ContactDetailsStep";
import { ReviewPayStep } from "./steps/ReviewPayStep";
import { ShipmentStep } from "./steps/ShipmentStep";

const STEP_COMPONENTS = [ShipmentStep, ContactDetailsStep, ReviewPayStep];

/** Steps shown next to the form-side video. */
const STEPS_WITH_VIDEO = new Set([0, 1]);

/**
 * The furthest step the saved data actually supports. Protects against a
 * stale or tampered sessionStorage step pointing past missing data.
 */
function reachableStep(s: BookingState): number {
  if (!s.shipment || !s.quote) return 0;
  if (!s.contact || !s.details) return Math.min(s.step, 1);
  return s.step;
}

const stepFromUrl = (): number | null => {
  const raw = new URL(window.location.href).searchParams.get(
    bookingConfig.stepParam,
  );
  const n = raw === null ? NaN : Number(raw) - 1;
  return Number.isInteger(n) ? n : null;
};

export function BookingFlow() {
  const hydrated = useBookingHydration();
  const reduced = useReducedMotion();
  const step = useBookingStore(reachableStep);
  const storedStep = useBookingStore((s) => s.step);
  const goTo = useBookingStore((s) => s.goTo);
  const quote = useBookingStore((s) => s.quote);
  const offerIntroSeen = useBookingStore((s) => s.offerIntroSeen);
  const markOfferIntroSeen = useBookingStore((s) => s.markOfferIntroSeen);
  const topRef = useRef<HTMLDivElement>(null);

  // Limited offer: starts on landing, one countdown for the whole flow, and
  // the discount is dropped if the timer runs out before booking.
  useStartOfferOnLanding(hydrated);
  const { offer, countdown, live } = useOfferCountdown(true);
  const { claim, claiming } = useClaim();
  const autoQuote = useAutoQuote(hydrated);

  const price: PriceState = {
    quote,
    loading: autoQuote.loading,
    failed: autoQuote.failed,
    retry: autoQuote.retry,
    offer: quote?.offer ?? offer,
    countdown,
    live,
  };

  useEffect(() => {
    if (hydrated && step !== storedStep) goTo(step);
  }, [hydrated, step, storedStep, goTo]);

  // --- Each step gets a history entry (?step=N); UTM params are preserved. ---
  const urlSynced = useRef(false);
  useEffect(() => {
    if (!hydrated || urlSynced.current) return;
    urlSynced.current = true;
    const fromUrl = stepFromUrl();
    if (fromUrl !== null) goTo(fromUrl);
  }, [hydrated, goTo]);

  useEffect(() => {
    if (!hydrated || !urlSynced.current) return;
    const url = new URL(window.location.href);
    if (url.searchParams.get(bookingConfig.stepParam) === String(step + 1))
      return;
    url.searchParams.set(bookingConfig.stepParam, String(step + 1));
    const first = !window.history.state?.ccgStep;
    window.history[first ? "replaceState" : "pushState"](
      { ccgStep: true },
      "",
      url,
    );
  }, [step, hydrated]);

  useEffect(() => {
    const onPop = () => {
      const n = stepFromUrl();
      goTo(n ?? 0);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [goTo]);

  // Direction-aware transitions: forward slides left, Back slides right.
  const [nav, setNav] = useState({ step, dir: 1 });
  if (nav.step !== step) setNav({ step, dir: step > nav.step ? 1 : -1 });

  // Bring the new step into view and move focus to it for keyboard and
  // screen-reader users. Skip the very first render.
  const firstRender = useRef(true);
  useEffect(() => {
    if (!hydrated) return;
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    topRef.current?.scrollIntoView({
      behavior: reduced ? "auto" : "smooth",
      block: "start",
    });
    topRef.current?.focus({ preventScroll: true });
  }, [step, hydrated, reduced]);

  const handleClaim = useCallback(async () => {
    const result = await claim();
    // Let the celebration play over the card before the modal closes.
    if (result?.status === "claimed" && !reduced) {
      await new Promise((r) => setTimeout(r, 1100));
    }
    markOfferIntroSeen();
  }, [claim, markOfferIntroSeen, reduced]);

  if (!hydrated) {
    return (
      <div className="container mx-auto grid gap-6 py-10" aria-busy="true">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  // The reward opens as a modal over the form while it can still be claimed.
  const showLanding = !offerIntroSeen && offer?.status === "available" && live;

  const Step = STEP_COMPONENTS[step];
  const withVideo = STEPS_WITH_VIDEO.has(step);
  const video = bookingContent.videos.intro;
  const variants = reduced ? stepVariantsReduced : stepVariants;

  return (
    <LayoutGroup>
      <div
        id="booking-form"
        className="container mx-auto grid scroll-mt-4 gap-8 py-10 pb-24 lg:pb-10"
      >
        <div
          ref={topRef}
          tabIndex={-1}
          className="grid scroll-mt-6 gap-6 outline-none"
        >
          <OfferBar
            offer={offer}
            countdown={countdown}
            live={live}
            claiming={claiming}
            onClaim={() => void claim()}
          />
          <BookingStepper current={step} />
        </div>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:items-start">
          <div className="grid gap-6 lg:sticky lg:top-6">
            {withVideo && (
              <VideoPanel
                src={video.src}
                poster={video.poster}
                label={video.label}
              />
            )}
            <PricePanel price={price} />
          </div>

          <div className="min-w-0">
            <AnimatePresence mode="wait" initial={false} custom={nav.dir}>
              <motion.div
                key={step}
                custom={nav.dir}
                variants={{
                  ...variants,
                  center: { ...variants.center, ...staggerParent.center },
                }}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: duration.base, ease: ease.out }}
              >
                <Step />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
      <PriceBar price={price} />
      {offer && (
        <OfferLanding
          open={showLanding}
          offer={offer}
          countdown={countdown}
          claiming={claiming}
          onClaim={handleClaim}
          onSkip={markOfferIntroSeen}
        />
      )}
    </LayoutGroup>
  );
}
