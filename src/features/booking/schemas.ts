import { z } from "zod";
import {
  CATEGORIES,
  MIN_ADVANCE_PERCENT,
  US_STATES,
  VEHICLE_TYPES,
} from "./constants";

const VEHICLE_TYPE_VALUES = VEHICLE_TYPES.map((t) => t.value) as [
  (typeof VEHICLE_TYPES)[number]["value"],
  ...(typeof VEHICLE_TYPES)[number]["value"][],
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const requiredText = (label: string, max = 200) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required`)
    .max(max, `${label} is too long`);

const optionalText = (max = 500) => z.string().trim().max(max);

export function phoneDigits(value: string): string {
  return value.replace(/\D/g, "");
}

export function isValidUsPhone(value: string): boolean {
  const digits = phoneDigits(value);
  return digits.length === 10 || (digits.length === 11 && digits[0] === "1");
}

const phone = (label: string) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required`)
    .refine(isValidUsPhone, "Enter a valid US phone number");

const optionalPhone = z
  .string()
  .trim()
  .refine((v) => v === "" || isValidUsPhone(v), "Enter a valid US phone number");

/** Local calendar date as yyyy-mm-dd (what <input type="date"> uses). */
export function todayIsoDate(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

const yesNo = z.enum(["yes", "no"], { error: "Choose yes or no" });
const positiveInt = /^[1-9]\d*$/;

// ---------------------------------------------------------------------------
// Step 1 — Shipment
// One flat form for all categories; category-specific fields are validated
// conditionally so react-hook-form keeps simple, stable field paths.
// ---------------------------------------------------------------------------

export const shipmentSchema = z
  .object({
    category: z.enum(CATEGORIES, { error: "Choose what you're shipping" }),
    pickupLocation: requiredText("Pickup location"),
    deliveryLocation: requiredText("Delivery location"),
    availableDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose the first available pickup date")
      .refine((v) => v >= todayIsoDate(), "Date can't be in the past"),

    // Vehicle
    vehicleType: z.enum(VEHICLE_TYPE_VALUES).optional(),
    vehicleYear: z.string().trim(),
    vehicleMake: optionalText(60),
    vehicleModel: optionalText(60),
    vin: z.string().trim(),
    trailerType: z.enum(["open", "enclosed"]).optional(),
    condition: z.enum(["running", "non_running"]).optional(),

    // Freight
    freightDescription: optionalText(300),
    freightPieces: z.string().trim(),
    freightWeightLbs: z.string().trim(),
    freightDimensions: optionalText(100),
    liftgate: yesNo.optional(),

    // Heavy equipment
    equipmentQuantity: z.enum(["single", "multiple"]).optional(),
    equipmentType: optionalText(100),
    equipmentMakeModel: optionalText(100),
    equipmentDimensions: optionalText(100),
    equipmentWeightLbs: z.string().trim(),
    equipmentOperable: yesNo.optional(),
    loadingAssistPickup: yesNo.optional(),
    unloadingAssistDelivery: yesNo.optional(),
    specialInstructions: optionalText(1000),
  })
  .superRefine((v, ctx) => {
    const need = (ok: boolean, path: keyof typeof v, message: string) => {
      if (!ok) ctx.addIssue({ code: "custom", path: [path], message });
    };

    if (v.category === "vehicle") {
      need(!!v.vehicleType, "vehicleType", "Choose the vehicle type");
      const year = Number(v.vehicleYear);
      const maxYear = new Date().getFullYear() + 1;
      need(
        /^\d{4}$/.test(v.vehicleYear) && year >= 1900 && year <= maxYear,
        "vehicleYear",
        "Enter a valid year",
      );
      need(v.vehicleMake !== "", "vehicleMake", "Make is required");
      need(v.vehicleModel !== "", "vehicleModel", "Model is required");
      need(
        v.vin === "" || /^[A-HJ-NPR-Z0-9]{17}$/i.test(v.vin),
        "vin",
        "VIN must be 17 characters",
      );
      need(!!v.trailerType, "trailerType", "Choose open or enclosed");
      need(!!v.condition, "condition", "Is the vehicle running?");
    }

    if (v.category === "freight") {
      need(
        v.freightDescription !== "",
        "freightDescription",
        "Describe what you're shipping",
      );
      need(
        positiveInt.test(v.freightPieces),
        "freightPieces",
        "Enter the number of pieces",
      );
      need(
        positiveInt.test(v.freightWeightLbs),
        "freightWeightLbs",
        "Enter the total weight",
      );
      need(!!v.liftgate, "liftgate", "Choose yes or no");
    }

    if (v.category === "heavy_equipment") {
      need(!!v.equipmentQuantity, "equipmentQuantity", "Choose one");
      need(
        v.equipmentType !== "",
        "equipmentType",
        "Type of equipment is required",
      );
      need(
        v.equipmentMakeModel !== "",
        "equipmentMakeModel",
        "Make & model is required",
      );
      need(
        positiveInt.test(v.equipmentWeightLbs),
        "equipmentWeightLbs",
        "Enter the weight",
      );
      need(!!v.equipmentOperable, "equipmentOperable", "Choose yes or no");
      need(!!v.loadingAssistPickup, "loadingAssistPickup", "Choose yes or no");
      need(
        !!v.unloadingAssistDelivery,
        "unloadingAssistDelivery",
        "Choose yes or no",
      );
    }
  });

export type ShipmentFormValues = z.infer<typeof shipmentSchema>;

export const emptyShipment: ShipmentFormValues = {
  category: "vehicle",
  pickupLocation: "",
  deliveryLocation: "",
  availableDate: "",
  vehicleType: undefined,
  vehicleYear: "",
  vehicleMake: "",
  vehicleModel: "",
  vin: "",
  trailerType: undefined,
  condition: undefined,
  freightDescription: "",
  freightPieces: "",
  freightWeightLbs: "",
  freightDimensions: "",
  liftgate: undefined,
  equipmentQuantity: undefined,
  equipmentType: "",
  equipmentMakeModel: "",
  equipmentDimensions: "",
  equipmentWeightLbs: "",
  equipmentOperable: undefined,
  loadingAssistPickup: undefined,
  unloadingAssistDelivery: undefined,
  specialInstructions: "",
};

// ---------------------------------------------------------------------------
// Step 2 — Contact
// ---------------------------------------------------------------------------

export const contactSchema = z.object({
  firstName: requiredText("First name", 60),
  lastName: requiredText("Last name", 60),
  email: z.string().trim().pipe(z.email("Enter a valid email address")),
  phone: phone("Phone number"),
  smsConsent: z.boolean(),
});

export type ContactFormValues = z.infer<typeof contactSchema>;

export const emptyContact: ContactFormValues = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  smsConsent: false,
};

// ---------------------------------------------------------------------------
// Step 4 — Pickup & delivery details
// ---------------------------------------------------------------------------

const locationDetailsSchema = z.object({
  locationType: z.enum(["residential", "commercial"], {
    error: "Choose residential or commercial",
  }),
  address: requiredText("Full address", 200),
  contactName: requiredText("Contact name", 120),
  contactPhone: phone("Contact phone"),
  secondaryName: optionalText(120),
  secondaryPhone: optionalPhone,
});

export const detailsSchema = z.object({
  pickup: locationDetailsSchema.extend({
    timeAvailable: z
      .string()
      .refine((v) => v === "" || /^\d{2}:\d{2}$/.test(v), "Enter a valid time"),
    pickupWindow: optionalText(100),
  }),
  delivery: locationDetailsSchema,
});

export type DetailsFormValues = z.infer<typeof detailsSchema>;

// ---------------------------------------------------------------------------
// Step 5 — Complete your payment (billing + payment option)
// ---------------------------------------------------------------------------

export const paymentSchema = z
  .object({
    billingAddress: requiredText("Billing address", 200),
    city: requiredText("City", 100),
    state: z.enum(US_STATES, { error: "Choose a state" }),
    zip: z
      .string()
      .trim()
      .regex(/^\d{5}(-\d{4})?$/, "Enter a valid ZIP code"),
    plan: z.enum(["full", "installments"]),
    advancePercent: z.string().trim(),
    acceptTerms: z
      .boolean()
      .refine((v) => v, "You must accept the terms to continue"),
  })
  .superRefine((v, ctx) => {
    if (v.plan !== "installments") return;
    const n = Number(v.advancePercent);
    if (!/^\d{1,3}$/.test(v.advancePercent) || n < MIN_ADVANCE_PERCENT || n > 100) {
      ctx.addIssue({
        code: "custom",
        path: ["advancePercent"],
        message: `Enter a percentage between ${MIN_ADVANCE_PERCENT} and 100`,
      });
    }
  });

export type PaymentFormValues = z.infer<typeof paymentSchema>;
