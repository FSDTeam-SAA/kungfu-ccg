import { CATEGORY_OPTIONS, VEHICLE_TYPES } from "./constants";
import type { ShipmentFormValues } from "./schemas";
import type { Category } from "./types";

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
});

export const formatUsd = (amount: number) => usd.format(amount);

export const categoryLabel = (category: Category) =>
  CATEGORY_OPTIONS.find((o) => o.value === category)?.label ?? category;

/** One-line description of what's being shipped, for summaries. */
export function describeShipment(s: ShipmentFormValues): string {
  switch (s.category) {
    case "vehicle":
      return `${s.vehicleYear} ${s.vehicleMake} ${s.vehicleModel} · ${
        VEHICLE_TYPES.find((t) => t.value === s.vehicleType)?.label ?? "Vehicle"
      } · ${
        s.trailerType === "enclosed" ? "Enclosed" : "Open"
      } · ${s.condition === "non_running" ? "Non-running" : "Running"}`;
    case "freight":
      return `${s.freightDescription} · ${s.freightPieces} pcs · ${s.freightWeightLbs} lbs`;
    case "heavy_equipment":
      return `${s.equipmentType} · ${s.equipmentMakeModel} · ${s.equipmentWeightLbs} lbs`;
  }
}
