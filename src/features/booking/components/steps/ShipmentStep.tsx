"use client";

import { useEffect } from "react";
import { useForm, useWatch, type Control } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Car, Package, Tractor } from "lucide-react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CATEGORY_OPTIONS,
  CONDITION_OPTIONS,
  ENABLED_CATEGORIES,
  EQUIPMENT_QUANTITY_OPTIONS,
  LOCATION_TYPE_OPTIONS,
  TRAILER_OPTIONS,
  VEHICLE_TYPES,
  YES_NO_OPTIONS,
} from "../../constants";
import { bookingConfig } from "../../config";
import { bookingContent } from "../../content";
import {
  emptyShipment,
  shipmentSchema,
  todayIsoDate,
  type ShipmentFormValues,
} from "../../schemas";
import { useBookingStore } from "../../store/booking.store";
import { checkUsAddress } from "../../address";
import { siteContent } from "@/components/layout/site-content";
import { AdditionalVehicles } from "../fields/AdditionalVehicles";
import { AddressField } from "../fields/AddressField";
import { ChoiceField } from "../fields/ChoiceField";
import { TextField } from "../fields/TextField";
import { StepActions, StepCard } from "../StepCard";

const CATEGORY_ICONS = {
  vehicle: <Car className="size-5" />,
  freight: <Package className="size-5" />,
  heavy_equipment: <Tractor className="size-5" />,
};

const categoryOptions = CATEGORY_OPTIONS.filter((o) =>
  ENABLED_CATEGORIES.includes(o.value),
).map((o) => ({
  ...o,
  icon: CATEGORY_ICONS[o.value],
}));

type C = Control<ShipmentFormValues>;
const copy = bookingContent.steps.shipment;

export function ShipmentStep() {
  const saved = useBookingStore((s) => s.shipment);
  const saveShipment = useBookingStore((s) => s.saveShipment);
  const next = useBookingStore((s) => s.next);

  const form = useForm<ShipmentFormValues>({
    resolver: zodResolver(shipmentSchema),
    defaultValues: saved ?? emptyShipment,
    mode: "onTouched",
  });
  const category = useWatch({ control: form.control, name: "category" });

  const watched = useWatch({ control: form.control });

  // Price as early as possible: once vehicle + route are valid, save them and
  // useAutoQuote (mounted in BookingFlow) requests the price. No validation
  // messages appear from this; it only reads.
  useEffect(() => {
    const parsed = shipmentSchema.safeParse(watched);
    if (!parsed.success) return;
    const timer = setTimeout(
      () => saveShipment(parsed.data),
      bookingConfig.autoQuoteDelayMs,
    );
    return () => clearTimeout(timer);
  }, [watched, saveShipment]);

  const onSubmit = (values: ShipmentFormValues) => {
    saveShipment(values);
    next();
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        noValidate
        className="grid gap-6"
      >
        <StepCard title={copy.title}>
          {categoryOptions.length > 1 && (
            <ChoiceField
              control={form.control}
              name="category"
              label={copy.categoryLabel}
              options={categoryOptions}
              variant="cards"
              columns={3}
              hideLabel
            />
          )}

          {category === "vehicle" && (
            <>
              <VehicleFields control={form.control} />
              <AdditionalVehicles control={form.control} />
            </>
          )}
          {category === "freight" && <FreightFields control={form.control} />}
          {category === "heavy_equipment" && (
            <HeavyEquipmentFields control={form.control} />
          )}
        </StepCard>

        <StepCard title={copy.routeTitle}>
          <CrossBorderNotice
            pickup={watched.pickupLocation ?? ""}
            delivery={watched.deliveryLocation ?? ""}
          />
          <div className="grid gap-5 sm:grid-cols-2">
            <AddressField
              control={form.control}
              name="pickupLocation"
              label="Pickup address (street, city, state, ZIP)"
              placeholder="e.g., 1234 Market St, San Francisco, CA 94103"
              autoComplete="street-address"
              required
            />
            <AddressField
              control={form.control}
              name="deliveryLocation"
              label="Delivery address (street, city, state, ZIP)"
              placeholder="e.g., 500 Main St, Austin, TX 78701"
              autoComplete="off"
              required
            />
            <ChoiceField
              control={form.control}
              name="deliveryLocationType"
              label="Delivery location type"
              options={LOCATION_TYPE_OPTIONS}
            />
            <TextField
              control={form.control}
              name="availableDate"
              label="First available pickup date"
              type="date"
              min={todayIsoDate()}
              required
            />
          </div>
        </StepCard>

        <StepActions backDisabled nextLabel={copy.continue} />
      </form>
    </Form>
  );
}

function VehicleFields({ control }: { control: C }) {
  return (
    <div className="grid gap-5 sm:grid-cols-3">
      <FormField
        control={control}
        name="vehicleType"
        render={({ field }) => (
          <FormItem className="sm:col-span-3">
            <FormLabel className="text-foreground text-sm font-semibold">
              Vehicle type<span aria-hidden="true">*</span>
            </FormLabel>
            <Select value={field.value ?? ""} onValueChange={field.onChange}>
              <FormControl>
                <SelectTrigger
                  className="h-12! w-full"
                  onBlur={field.onBlur}
                  ref={field.ref}
                  aria-required
                >
                  <SelectValue placeholder="Choose the vehicle type" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {VEHICLE_TYPES.map((t) => (
                  <SelectItem key={t.value} value={t.value}>
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />
      <TextField
        control={control}
        name="vehicleYear"
        label="Year"
        placeholder="e.g., 2021"
        inputMode="numeric"
        maxLength={4}
        required
      />
      <TextField
        control={control}
        name="vehicleMake"
        label="Make"
        placeholder="e.g., Toyota"
        required
      />
      <TextField
        control={control}
        name="vehicleModel"
        label="Model"
        placeholder="e.g., Camry"
        required
      />
      <TextField
        control={control}
        name="vehicleColor"
        label="Colour (optional)"
        placeholder="e.g., Silver"
        className="sm:col-span-3"
      />
      <TextField
        control={control}
        name="vin"
        label="VIN (Suggested)"
        placeholder="17 characters"
        maxLength={17}
        className="sm:col-span-3"
      />
      <ChoiceField
        control={control}
        name="trailerType"
        label="Transport type"
        options={TRAILER_OPTIONS}
        variant="cards"
        className="sm:col-span-3"
        required
      />
      <ChoiceField
        control={control}
        name="condition"
        label="Vehicle condition"
        options={CONDITION_OPTIONS}
        className="sm:col-span-3"
        required
      />
    </div>
  );
}

function FreightFields({ control }: { control: C }) {
  // PLACEHOLDER fields — Figma has no freight-specific design yet.
  return (
    <div className="grid gap-5 sm:grid-cols-3">
      <TextField
        control={control}
        name="freightDescription"
        label="What are you shipping?"
        placeholder="e.g., 4 pallets of boxed auto parts"
        className="sm:col-span-3"
        required
      />
      <TextField
        control={control}
        name="freightPieces"
        label="Pieces / pallets"
        placeholder="e.g., 4"
        inputMode="numeric"
        required
      />
      <TextField
        control={control}
        name="freightWeightLbs"
        label="Total weight (lbs)"
        placeholder="e.g., 1200"
        inputMode="numeric"
        required
      />
      <TextField
        control={control}
        name="freightDimensions"
        label="Dimensions (L × W × H)"
        placeholder="e.g., 48 × 40 × 50 in"
      />
      <ChoiceField
        control={control}
        name="liftgate"
        label="Liftgate needed?"
        options={YES_NO_OPTIONS}
        className="sm:col-span-3"
        required
      />
    </div>
  );
}

function HeavyEquipmentFields({ control }: { control: C }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <ChoiceField
        control={control}
        name="equipmentQuantity"
        label="How many items are you shipping?"
        options={EQUIPMENT_QUANTITY_OPTIONS}
        className="sm:col-span-2"
        required
      />
      <TextField
        control={control}
        name="equipmentType"
        label="Type of equipment"
        placeholder="e.g., Skid steer"
        required
      />
      <TextField
        control={control}
        name="equipmentMakeModel"
        label="Make & model"
        placeholder="e.g., Bobcat S650"
        required
      />
      <TextField
        control={control}
        name="equipmentDimensions"
        label="Dimensions (L × W × H)"
        placeholder="e.g., 12 × 6 × 7 ft"
      />
      <TextField
        control={control}
        name="equipmentWeightLbs"
        label="Weight (lbs)"
        placeholder="e.g., 8000"
        inputMode="numeric"
        required
      />
      <ChoiceField
        control={control}
        name="equipmentOperable"
        label="Does the equipment start & operate?"
        options={YES_NO_OPTIONS}
        required
      />
      <ChoiceField
        control={control}
        name="loadingAssistPickup"
        label="Loading assistance at pickup?"
        options={YES_NO_OPTIONS}
        required
      />
      <ChoiceField
        control={control}
        name="unloadingAssistDelivery"
        label="Off-loading assistance at delivery?"
        options={YES_NO_OPTIONS}
        required
      />
      <TextField
        control={control}
        name="specialInstructions"
        label="Special handling instructions"
        placeholder="Anything our drivers should know"
        multiline
        className="sm:col-span-2"
      />
    </div>
  );
}

/** Canada and cross-border requests are not quoted online. */
function CrossBorderNotice({
  pickup,
  delivery,
}: {
  pickup: string;
  delivery: string;
}) {
  const blocked = [pickup, delivery].some((a) => {
    const r = checkUsAddress(a);
    return !r.ok && r.reason === "canada";
  });
  if (!blocked) return null;
  return (
    <div
      role="alert"
      className="grid gap-2 rounded-md border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
    >
      <p className="font-semibold">{copy.crossBorderTitle}</p>
      <p>{copy.crossBorderBody}</p>
      <p className="flex flex-wrap gap-x-4 gap-y-1 font-medium">
        <a href={siteContent.phoneHref} className="underline">
          Call {siteContent.phoneDisplay}
        </a>
        <a
          href={`mailto:${bookingConfig.crossBorder.email}`}
          className="underline"
        >
          Email us
        </a>
        <a
          href={bookingConfig.crossBorder.standardQuoteHref}
          className="underline"
        >
          Standard quote form
        </a>
      </p>
    </div>
  );
}
