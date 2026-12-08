"use client";

import { useState } from "react";
import { useForm, type Control } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { Form } from "@/components/ui/form";
import { LOCATION_TYPE_OPTIONS } from "../../constants";
import { bookingContent } from "../../content";
import {
  detailsSchema,
  type ContactFormValues,
  type DetailsFormValues,
  type ShipmentFormValues,
} from "../../schemas";
import { useBookingStore } from "../../store/booking.store";
import { ChoiceField } from "../fields/ChoiceField";
import { TextField } from "../fields/TextField";
import { StepActions, StepCard } from "../StepCard";

const copy = bookingContent.steps.details;

function defaultsFrom(
  shipment: ShipmentFormValues | null,
  contact: ContactFormValues | null,
): DetailsFormValues {
  const name = contact ? `${contact.firstName} ${contact.lastName}` : "";
  const phone = contact?.phone ?? "";
  const location = {
    locationType: "residential" as const,
    contactName: name,
    contactPhone: phone,
    secondaryName: "",
    secondaryPhone: "",
  };
  return {
    pickup: {
      ...location,
      address: shipment?.pickupLocation ?? "",
      timeAvailable: "",
      pickupWindow: "",
    },
    delivery: { ...location, address: shipment?.deliveryLocation ?? "" },
  };
}

export function DetailsStep() {
  const saved = useBookingStore((s) => s.details);
  const shipment = useBookingStore((s) => s.shipment);
  const contact = useBookingStore((s) => s.contact);
  const saveDetails = useBookingStore((s) => s.saveDetails);
  const back = useBookingStore((s) => s.back);
  const next = useBookingStore((s) => s.next);

  const form = useForm<DetailsFormValues>({
    resolver: zodResolver(detailsSchema),
    defaultValues: saved ?? defaultsFrom(shipment, contact),
    mode: "onTouched",
  });

  const onSubmit = (values: DetailsFormValues) => {
    saveDetails(values);
    next();
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        noValidate
        className="grid gap-6"
      >
        <p className="text-muted-foreground text-sm">{copy.description}</p>

        <LocationCard
          control={form.control}
          kind="pickup"
          title="Pickup Information"
          initiallyShowExtra={!!saved?.pickup.secondaryName}
        >
          <TextField
            control={form.control}
            name="pickup.timeAvailable"
            label="Time of day first available (local time)"
            type="time"
          />
          <TextField
            control={form.control}
            name="pickup.pickupWindow"
            label="Pickup window (optional)"
            placeholder="e.g., 3 days beginning tomorrow"
          />
        </LocationCard>

        <LocationCard
          control={form.control}
          kind="delivery"
          title="Delivery Information"
          initiallyShowExtra={!!saved?.delivery.secondaryName}
        />

        <StepActions onBack={back} />
      </form>
    </Form>
  );
}

function LocationCard({
  control,
  kind,
  title,
  initiallyShowExtra,
  children,
}: {
  control: Control<DetailsFormValues>;
  kind: "pickup" | "delivery";
  title: string;
  initiallyShowExtra: boolean;
  children?: React.ReactNode;
}) {
  const [showExtra, setShowExtra] = useState(initiallyShowExtra);
  const place = kind === "pickup" ? "pickup" : "delivery";

  return (
    <StepCard title={title}>
      <ChoiceField
        control={control}
        name={`${kind}.locationType`}
        label={`Is this a residential or commercial ${place} location?`}
        options={LOCATION_TYPE_OPTIONS}
        required
      />
      <TextField
        control={control}
        name={`${kind}.address`}
        label={`${kind === "pickup" ? "Pickup" : "Delivery"} address (street, city, state, ZIP)`}
        placeholder="e.g., 1234 Market St, San Francisco, CA 94103"
        autoComplete="street-address"
        required
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          control={control}
          name={`${kind}.contactName`}
          label={`Primary ${place} contact name`}
          placeholder="e.g., Jenny"
          required
        />
        <TextField
          control={control}
          name={`${kind}.contactPhone`}
          label={`Primary ${place} contact phone`}
          type="tel"
          placeholder="(555) 555-5555"
          required
        />
        {children}
      </div>

      {showExtra ? (
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            control={control}
            name={`${kind}.secondaryName`}
            label="Secondary contact name"
            placeholder="e.g., Marco"
          />
          <TextField
            control={control}
            name={`${kind}.secondaryPhone`}
            label="Secondary contact phone"
            type="tel"
            placeholder="(555) 555-5555"
          />
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setShowExtra(true)}
          className="text-primary flex w-fit items-center gap-1 text-sm font-medium underline"
        >
          <Plus className="size-4" />
          Add another contact
        </button>
      )}
    </StepCard>
  );
}
