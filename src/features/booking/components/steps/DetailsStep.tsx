"use client";

// Pickup / delivery contact cards, used inside the merged "Schedule & contact"
// step (ContactDetailsStep).

import { useState } from "react";
import type { Control } from "react-hook-form";
import { Plus } from "lucide-react";
import { LOCATION_TYPE_OPTIONS } from "../../constants";
import type { ScheduleContactFormValues } from "../../schemas";
import { AddressField } from "../fields/AddressField";
import { ChoiceField } from "../fields/ChoiceField";
import { TextField } from "../fields/TextField";
import { StepCard } from "../StepCard";

export function LocationCard({
  control,
  kind,
  title,
  initiallyShowExtra,
  children,
}: {
  control: Control<ScheduleContactFormValues>;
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
      <AddressField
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
