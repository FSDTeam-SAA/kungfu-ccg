"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  BadgeDollarSign,
  CreditCard,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { useRef } from "react";
import { siteContent } from "@/components/layout/site-content";
import { bookingContent } from "../content";
import { duration, ease, stagger } from "../motion";

const BENEFIT_ICONS = [BadgeDollarSign, CreditCard, ShieldCheck];

/** Route line with a truck driving pickup → delivery (transform-only motion). */
const ROUTE = "M30 130 C 110 20, 200 190, 370 50";

function RouteArt({ animate }: { animate: boolean }) {
  const { from, to } = bookingContent.hero;
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto w-full max-w-md select-none"
    >
      <svg viewBox="0 0 400 180" className="w-full" fill="none">
        <path
          d={ROUTE}
          stroke="url(#route)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray="2 10"
          className="motion-safe:animate-[route-dash_1.6s_linear_infinite]"
        />
        <defs>
          <linearGradient id="route" x1="0" x2="1">
            <stop stopColor="#f2d57e" />
            <stop offset="1" stopColor="#d4af37" />
          </linearGradient>
        </defs>
        <circle cx="30" cy="130" r="9" fill="#f2d57e" />
        <circle cx="30" cy="130" r="18" stroke="#f2d57e" strokeOpacity=".4" />
        <circle cx="370" cy="50" r="9" fill="#d4af37" />
        <circle cx="370" cy="50" r="18" stroke="#d4af37" strokeOpacity=".4" />
        {/* Truck rides the same curve in SVG space, so it stays on the line at any width. */}
        <g transform={animate ? undefined : "translate(370 50)"}>
          <circle r="17" fill="#fff" />
          <path
            d="M-9 -6h11v9h-11zM2 -3h4l3 3v3h-7zM-5 5a2 2 0 1 0 .01 0M6 5a2 2 0 1 0 .01 0"
            fill="#1d2b4f"
          />
          {animate && (
            <animateMotion
              dur="6s"
              repeatCount="indefinite"
              path={ROUTE}
              keyPoints="0;1;1;0"
              keyTimes="0;0.45;0.55;1"
              calcMode="linear"
            />
          )}
        </g>
      </svg>
      <span className="absolute bottom-[18%] left-0 rounded-full bg-white/10 px-3 py-1 text-xs text-white/90">
        {from}
      </span>
      <span className="absolute top-[12%] right-0 rounded-full bg-white/10 px-3 py-1 text-xs text-white/90">
        {to}
      </span>
    </div>
  );
}

export function BookingHero() {
  const { hero } = bookingContent;
  const reduced = useReducedMotion();
  const root = useRef<HTMLElement>(null);

  // Pointer-following glow: writes CSS variables, no React re-render.
  const onMove = (e: React.PointerEvent) => {
    const el = root.current;
    if (!el || reduced) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  const scrollToForm = () =>
    document.getElementById("booking-form")?.scrollIntoView({
      behavior: reduced ? "auto" : "smooth",
      block: "start",
    });

  const item = (i: number) =>
    ({
      initial: reduced ? false : { opacity: 0, y: 16 },
      animate: { opacity: 1, y: 0 },
      transition: {
        duration: duration.slow,
        ease: ease.out,
        delay: i * stagger.field * 3,
      },
    }) as const;

  return (
    <section
      ref={root}
      onPointerMove={onMove}
      className="relative isolate overflow-hidden bg-linear-to-br from-[#0e1530] via-[#1d2b4f] to-[#435770] text-white"
      style={{ "--mx": "70%", "--my": "20%" } as React.CSSProperties}
    >
      {/* Soft gold spotlight that follows the pointer. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-70"
        style={{
          background:
            "radial-gradient(420px circle at var(--mx) var(--my), rgb(212 175 55 / 0.22), transparent 70%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 -z-10 size-96 rounded-full bg-[#d4af37]/10 blur-3xl"
      />

      <div className="container mx-auto grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:py-20">
        <div className="grid gap-6">
          <motion.p
            {...item(0)}
            className="flex w-fit items-center gap-2 rounded-full border border-[#d4af37]/40 bg-[#d4af37]/10 px-4 py-1.5 text-sm font-medium text-[#f2d57e]"
          >
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full rounded-full bg-[#f2d57e] opacity-70 motion-safe:animate-ping" />
              <span className="relative inline-flex size-2 rounded-full bg-[#f2d57e]" />
            </span>
            {hero.eyebrow}
          </motion.p>

          <motion.h1
            {...item(1)}
            className="text-4xl leading-tight font-bold sm:text-5xl lg:text-6xl"
          >
            {hero.titleStart}{" "}
            <span className="bg-linear-to-r from-[#f2d57e] to-[#d4af37] bg-clip-text text-transparent">
              {hero.titleHighlight}
            </span>
          </motion.h1>

          <motion.p {...item(2)} className="max-w-xl text-lg text-white/85">
            {hero.subtitle}
          </motion.p>

          <motion.div
            {...item(3)}
            className="flex flex-wrap items-center gap-4"
          >
            <button
              type="button"
              onClick={scrollToForm}
              className="group relative inline-flex min-h-14 items-center gap-2 overflow-hidden rounded-full bg-linear-to-r from-[#d4af37] to-[#f2d57e] px-8 text-lg font-bold text-[#1d2b4f] transition-transform hover:scale-[1.03] hover:brightness-105 focus-visible:ring-4 focus-visible:ring-white/60 focus-visible:outline-none active:scale-95"
            >
              <span
                aria-hidden="true"
                className="animate-sheen pointer-events-none absolute inset-y-0 left-0 w-1/4 bg-white/40 blur-md"
              />
              {hero.cta}
              <ArrowDown className="size-5 transition-transform group-hover:translate-y-0.5" />
            </button>
            <span className="rounded-full border border-white/25 bg-white/10 px-4 py-2 text-sm font-semibold">
              {hero.offerPill}
            </span>
          </motion.div>

          <motion.p
            {...item(4)}
            className="flex items-center gap-2 text-sm text-white/80"
          >
            <Phone className="size-4" aria-hidden="true" />
            {hero.phoneLead}{" "}
            <a href={siteContent.phoneHref} className="font-semibold underline">
              {siteContent.phoneDisplay}
            </a>
          </motion.p>
        </div>

        <motion.div {...item(2)} className="grid gap-6">
          <RouteArt animate={!reduced} />
          <ul className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            {hero.benefits.map((b, i) => {
              const Icon = BENEFIT_ICONS[i];
              return (
                <li
                  key={b.title}
                  className="rounded-xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm transition-transform motion-safe:hover:-translate-y-1 hover:bg-white/15"
                >
                  <Icon
                    className="mb-2 size-5 text-[#f2d57e]"
                    aria-hidden="true"
                  />
                  <p className="text-sm font-semibold">{b.title}</p>
                  <p className="mt-0.5 text-xs text-white/75">{b.body}</p>
                </li>
              );
            })}
          </ul>
        </motion.div>
      </div>
    </section>
  );
}
