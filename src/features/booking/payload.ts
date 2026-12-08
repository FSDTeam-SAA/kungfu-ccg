import type { ShipmentFormValues } from "./schemas";
import type { ShipmentPayload } from "./types";

const yes = (v: "yes" | "no" | undefined) => v === "yes";
const orUndefined = (v: string) => (v === "" ? undefined : v);

/**
 * Turns the flat, already-validated step-1 form into the category-specific
 * payload the backend expects. Call only with values that passed
 * shipmentSchema, which guarantees the category's required fields are set.
 */
export function toShipmentPayload(v: ShipmentFormValues): ShipmentPayload {
  const route = {
    pickupLocation: v.pickupLocation,
    deliveryLocation: v.deliveryLocation,
    availableDate: v.availableDate,
  };

  switch (v.category) {
    case "vehicle":
      return {
        category: "vehicle",
        route,
        vehicle: {
          type: v.vehicleType ?? "other",
          year: Number(v.vehicleYear),
          make: v.vehicleMake,
          model: v.vehicleModel,
          vin: orUndefined(v.vin.toUpperCase()),
          trailerType: v.trailerType ?? "open",
          condition: v.condition ?? "running",
        },
      };
    case "freight":
      return {
        category: "freight",
        route,
        freight: {
          description: v.freightDescription,
          pieces: Number(v.freightPieces),
          weightLbs: Number(v.freightWeightLbs),
          dimensions: orUndefined(v.freightDimensions),
          liftgate: yes(v.liftgate),
        },
      };
    case "heavy_equipment":
      return {
        category: "heavy_equipment",
        route,
        equipment: {
          quantity: v.equipmentQuantity ?? "single",
          type: v.equipmentType,
          makeModel: v.equipmentMakeModel,
          dimensions: orUndefined(v.equipmentDimensions),
          weightLbs: Number(v.equipmentWeightLbs),
          operable: yes(v.equipmentOperable),
          loadingAssistPickup: yes(v.loadingAssistPickup),
          unloadingAssistDelivery: yes(v.unloadingAssistDelivery),
          specialInstructions: orUndefined(v.specialInstructions),
        },
      };
  }
}

/**
 * Only follow payment URLs that are same-origin paths or explicit HTTPS URLs
 * (optionally limited to an allowlist of hosts). A compromised or
 * misconfigured API response must not be able to send customers to an
 * arbitrary scheme (javascript:, data:, http:) or an unexpected site.
 *
 * @param allowedHosts e.g. from NEXT_PUBLIC_PAYMENT_HOSTS="pay.example.com"
 */
export function isSafePaymentUrl(
  url: string,
  origin: string,
  allowedHosts: readonly string[] = paymentHostsFromEnv(),
): boolean {
  // Same-origin path, but not protocol-relative ("//host" or "/\host").
  if (/^\/(?![/\\])/.test(url)) return true;
  if (!/^https:\/\//i.test(url)) return false;
  try {
    const parsed = new URL(url, origin);
    if (parsed.username || parsed.password) return false;
    return (
      allowedHosts.length === 0 ||
      allowedHosts.includes(parsed.hostname.toLowerCase())
    );
  } catch {
    return false;
  }
}

function paymentHostsFromEnv(): string[] {
  return (process.env.NEXT_PUBLIC_PAYMENT_HOSTS ?? "")
    .split(",")
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean);
}
