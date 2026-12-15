import { US_STATES } from "./constants";

// US-only address check for the instant quote. Until Google Places is wired
// (needs an API key), customers type the address; this makes sure it is a full
// US street address and detects Canada so those requests are redirected.

export type AddressCheck =
  | { ok: true; street: string; city: string; state: string; zip: string }
  | { ok: false; reason: "empty" | "incomplete" | "canada" };

const CA_PROVINCES = new Set([
  "AB",
  "BC",
  "MB",
  "NB",
  "NL",
  "NS",
  "NT",
  "NU",
  "ON",
  "PE",
  "QC",
  "SK",
  "YT",
]);
const CA_POSTAL = /\b[ABCEGHJ-NPRSTVXY]\d[A-Z][ -]?\d[A-Z]\d\b/i;
const STATE_ZIP = /^([A-Za-z]{2})\s+(\d{5})(?:-\d{4})?$/;
const ZIP_ONLY = /^(\d{5})(?:-\d{4})?$/;

export function checkUsAddress(raw: string): AddressCheck {
  const s = raw.trim();
  if (!s) return { ok: false, reason: "empty" };
  if (/\bcanada\b/i.test(s) || CA_POSTAL.test(s)) {
    return { ok: false, reason: "canada" };
  }

  const parts = s
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);
  let state: string;
  let zip: string;
  let head: string[];

  const last = parts.at(-1) ?? "";
  const combined = STATE_ZIP.exec(last);
  if (combined) {
    state = combined[1].toUpperCase();
    zip = combined[2];
    head = parts.slice(0, -1);
  } else if (ZIP_ONLY.test(last) && parts.length >= 4) {
    zip = last.slice(0, 5);
    state = (parts.at(-2) ?? "").toUpperCase();
    head = parts.slice(0, -2);
  } else {
    // "..., ON" style Canadian province with no postal code.
    const maybeState = last.split(/\s+/)[0]?.toUpperCase() ?? "";
    if (CA_PROVINCES.has(maybeState)) return { ok: false, reason: "canada" };
    return { ok: false, reason: "incomplete" };
  }

  if (CA_PROVINCES.has(state)) return { ok: false, reason: "canada" };
  if (!(US_STATES as readonly string[]).includes(state)) {
    return { ok: false, reason: "incomplete" };
  }
  if (head.length < 2) return { ok: false, reason: "incomplete" };

  const city = head.at(-1) as string;
  const street = head.slice(0, -1).join(", ");
  // A street address has a number ("1234 Market St"), not just a city name.
  if (!/\d/.test(street) || street.length < 4 || city.length < 2) {
    return { ok: false, reason: "incomplete" };
  }
  return { ok: true, street, city, state, zip };
}

export const ADDRESS_MESSAGES = {
  incomplete: "Enter the full address: street, city, state and ZIP",
  canada:
    "We can only quote US locations online. Please call, email or use our standard quote form.",
} as const;
