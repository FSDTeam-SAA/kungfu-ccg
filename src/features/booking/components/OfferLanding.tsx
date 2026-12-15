"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Loader2, Volume2, VolumeX } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { brandVars } from "@/components/layout/brand";
import { cn } from "@/lib/utils";
import { bookingContent } from "../content";
import { formatUsd } from "../format";
import type { Countdown } from "../hooks/useCountdown";
import { useCelebrate } from "../hooks/useCelebrate";
import { duration, ease } from "../motion";
import type { Offer } from "../types";
import { AnimatedNumber } from "./AnimatedNumber";
import { CountdownRing } from "./CountdownRing";

const copy = bookingContent.offerLanding;

/** Presenter voice line. Never autoplays: starts only on a click, with a mute control. */
function PresenterAudio() {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  if (!copy.presenter.audioSrc) return null;

  const toggle = () => {
    const el = audio.current;
    if (!el) return;
    if (el.paused) void el.play().then(() => setPlaying(true));
    else {
      el.pause();
      setPlaying(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <audio
        ref={audio}
        src={copy.presenter.audioSrc}
        preload="none"
        muted={muted}
        onEnded={() => setPlaying(false)}
      />
      <button
        type="button"
        onClick={toggle}
        className="min-h-11 rounded-full bg-white/10 px-4 text-sm text-white hover:bg-white/20"
      >
        {playing ? "Stop" : copy.presenter.audioLabel}
      </button>
      <button
        type="button"
        onClick={() => setMuted((m) => !m)}
        aria-label={
          muted ? copy.presenter.unmuteLabel : copy.presenter.muteLabel
        }
        className="grid size-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"
      >
        {muted ? (
          <VolumeX className="size-4" />
        ) : (
          <Volume2 className="size-4" />
        )}
      </button>
    </div>
  );
}

/**
 * The $100 reward as a ticket-style card in a modal over the form, with the
 * real server countdown. Closing it (X, Escape, outside click) skips the offer. Claiming fires confetti from the button; the card then
 * docks into the sticky price panel (shared layoutId "offer-card").
 */
export function OfferLanding({
  offer,
  countdown,
  claiming,
  onClaim,
  onSkip,
  open,
}: {
  open: boolean;
  offer: Offer;
  countdown: Countdown;
  claiming: boolean;
  onClaim: () => Promise<void> | void;
  onSkip: () => void;
}) {
  const reduced = useReducedMotion();
  const celebrate = useCelebrate();
  const button = useRef<HTMLButtonElement>(null);

  const handleClaim = async () => {
    celebrate(button.current);
    await onClaim();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onSkip()}>
      {/* Portalled outside the brand wrapper, so re-apply brand colours. */}
      <DialogContent
        style={brandVars}
        className="max-h-[92dvh] w-[calc(100%-1.5rem)] max-w-3xl overflow-y-auto border-0 bg-transparent p-0 shadow-none sm:max-w-3xl [&>button]:text-white"
      >
        <section className="grid w-full items-center gap-8 overflow-hidden rounded-2xl bg-linear-to-br from-[#0e1530] via-[#1d2b4f] to-[#2a3b66] p-6 text-white shadow-2xl sm:p-10 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <div className="grid justify-items-center gap-4">
            <Image
              src={copy.presenter.image}
              alt={copy.presenter.alt}
              width={280}
              height={320}
              className="h-56 w-auto rounded-xl object-cover md:h-72"
              priority
            />
            <PresenterAudio />
          </div>

          <div className="grid gap-5">
            <p className="text-sm font-medium tracking-widest text-[#f2d57e] uppercase">
              {copy.eyebrow}
            </p>
            <DialogTitle className="text-2xl font-semibold sm:text-3xl">
              {copy.title}
            </DialogTitle>
            <DialogDescription className="sr-only">
              {copy.body}
            </DialogDescription>

            <motion.div
              layoutId={reduced ? undefined : "offer-card"}
              initial={reduced ? false : { opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: duration.slow, ease: ease.out }}
              className="relative flex items-center justify-between gap-4 overflow-hidden rounded-xl border border-[#d4af37]/50 bg-linear-to-r from-[#d4af37]/25 to-[#f2d57e]/10 p-5 shadow-[0_0_40px_rgb(212_175_55/0.25)]"
            >
              <span
                aria-hidden="true"
                className="animate-sheen pointer-events-none absolute inset-y-0 left-0 w-1/4 bg-white/20 blur-md"
              />
              <div>
                <p className="bg-linear-to-r from-[#f2d57e] to-[#d4af37] bg-clip-text text-5xl font-extrabold text-transparent sm:text-6xl">
                  {/* Assistive tech gets the final amount, not the mid-count value. */}
                  <span className="sr-only">{formatUsd(offer.amount)} OFF</span>
                  <span aria-hidden="true">
                    <AnimatedNumber value={offer.amount} from={0} /> OFF
                  </span>
                </p>
                <p className="mt-1 text-sm text-white/80">{copy.body}</p>
              </div>
              <CountdownRing
                countdown={countdown}
                size={84}
                className="text-white"
              />
            </motion.div>

            <div className="flex flex-wrap items-center gap-4">
              <button
                ref={button}
                type="button"
                onClick={() => void handleClaim()}
                disabled={claiming}
                className={cn(
                  "animate-claim-pulse relative inline-flex min-h-14 items-center justify-center gap-2 overflow-hidden rounded-full bg-linear-to-r from-[#d4af37] to-[#f2d57e] px-10 text-lg font-bold text-[#1d2b4f]",
                  "transition-transform active:scale-95 hover:brightness-105 focus-visible:ring-4 focus-visible:ring-white/60 focus-visible:outline-none disabled:opacity-70",
                )}
              >
                {claiming && <Loader2 className="size-5 animate-spin" />}
                {copy.claim} · {formatUsd(offer.amount)}
              </button>
              <button
                type="button"
                onClick={onSkip}
                className="min-h-11 text-sm text-white/70 underline hover:text-white"
              >
                {copy.skip}
              </button>
            </div>
          </div>
        </section>
      </DialogContent>
    </Dialog>
  );
}
