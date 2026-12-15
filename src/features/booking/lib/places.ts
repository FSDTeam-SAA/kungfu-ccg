// Google Places (New) for address autocomplete. Currently switched OFF
// (bookingConfig.addressAutocomplete). When on, it loads only when a customer
// focuses an address field and NEXT_PUBLIC_GOOGLE_PLACES_API_KEY is set.
//
// The key is public by design (it ships to the browser): restrict it in Google
// Cloud to the portal's domain and to the Places API only.

import { bookingConfig } from "../config";

const KEY = process.env.NEXT_PUBLIC_GOOGLE_PLACES_API_KEY ?? "";

/** Needs both the config switch and a key; otherwise addresses are plain inputs. */
export const placesEnabled = (): boolean =>
  bookingConfig.addressAutocomplete && KEY !== "";

// Minimal shapes for the parts of the Maps JS API we use (no @types needed).
interface AddressComponent {
  longText: string | null;
  shortText: string | null;
  types: string[];
}
interface Place {
  addressComponents?: AddressComponent[];
  fetchFields(opts: { fields: string[] }): Promise<unknown>;
}
export interface PlacePrediction {
  text: { text: string };
  toPlace(): Place;
}
interface PlacesLibrary {
  AutocompleteSessionToken: new () => unknown;
  AutocompleteSuggestion: {
    fetchAutocompleteSuggestions(request: {
      input: string;
      sessionToken: unknown;
      includedRegionCodes: string[];
    }): Promise<{ suggestions: { placePrediction: PlacePrediction | null }[] }>;
  };
}
type MapsWindow = Window & {
  google?: {
    maps?: { importLibrary?: (name: string) => Promise<unknown> };
  };
};

let library: Promise<PlacesLibrary> | null = null;

function loadScript(): Promise<void> {
  const w = window as MapsWindow;
  if (w.google?.maps?.importLibrary) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    // loading=async exposes google.maps.importLibrary as soon as this loads.
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(KEY)}&v=weekly&loading=async`;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Google Maps failed to load"));
    document.head.appendChild(script);
  });
}

async function getLibrary(): Promise<PlacesLibrary> {
  library ??= loadScript()
    .then(
      () =>
        (window as MapsWindow).google?.maps?.importLibrary?.(
          "places",
        ) as Promise<PlacesLibrary>,
    )
    .catch((e) => {
      library = null; // allow a retry on the next focus
      throw e;
    });
  return library;
}

/** Start loading the script early (call on focus of an address field). */
export function preloadPlaces(): void {
  if (placesEnabled()) void getLibrary().catch(() => undefined);
}

/** One session per typing-then-picking, which keeps Google billing per session. */
export async function createSession(): Promise<unknown> {
  const { AutocompleteSessionToken } = await getLibrary();
  return new AutocompleteSessionToken();
}

export interface AddressSuggestion {
  text: string;
  prediction: PlacePrediction;
}

/** US addresses only, matching the business rule. */
export async function suggest(
  input: string,
  sessionToken: unknown,
): Promise<AddressSuggestion[]> {
  const { AutocompleteSuggestion } = await getLibrary();
  const { suggestions } =
    await AutocompleteSuggestion.fetchAutocompleteSuggestions({
      input,
      sessionToken,
      includedRegionCodes: ["us"],
    });
  return suggestions
    .map((s) => s.placePrediction)
    .filter((p): p is PlacePrediction => p !== null)
    .slice(0, 5)
    .map((prediction) => ({ text: prediction.text.text, prediction }));
}

/**
 * "street, city, state zip" from Google's address components, or null if a
 * part is missing (e.g. the customer picked a city, not a street address).
 */
export function composeUsAddress(
  components: AddressComponent[],
): string | null {
  const find = (type: string) => components.find((c) => c.types.includes(type));
  const number = find("street_number")?.longText;
  const route = find("route")?.longText;
  const unit = find("subpremise")?.longText;
  const street =
    [number, route].filter(Boolean).join(" ") + (unit ? ` #${unit}` : "");
  const city = (
    find("locality") ??
    find("postal_town") ??
    find("sublocality_level_1") ??
    find("neighborhood")
  )?.longText;
  const state = find("administrative_area_level_1")?.shortText;
  const zip = find("postal_code")?.longText;
  const suffix = find("postal_code_suffix")?.longText;
  if (!number || !route || !city || !state || !zip) return null;
  return `${street.trim()}, ${city}, ${state} ${zip}${suffix ? `-${suffix}` : ""}`;
}

/** Full address for a picked suggestion; falls back to Google's own text. */
export async function resolveSuggestion(s: AddressSuggestion): Promise<string> {
  try {
    const place = s.prediction.toPlace();
    await place.fetchFields({ fields: ["addressComponents"] });
    return composeUsAddress(place.addressComponents ?? []) ?? s.text;
  } catch {
    return s.text;
  }
}
