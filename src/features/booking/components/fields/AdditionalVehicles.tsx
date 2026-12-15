"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Plus, Trash2 } from "lucide-react";
import { useFieldArray, type Control } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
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
import { bookingConfig } from "../../config";
import { VEHICLE_TYPES } from "../../constants";
import { duration, ease } from "../../motion";
import { emptyExtraVehicle, type ShipmentFormValues } from "../../schemas";
import { TextField } from "./TextField";

/** "Add another vehicle": extra cards on the same page. The offer applies to each. */
export function AdditionalVehicles({
  control,
}: {
  control: Control<ShipmentFormValues>;
}) {
  const reduced = useReducedMotion();
  const { fields, append, remove } = useFieldArray({
    control,
    name: "additionalVehicles",
  });
  const canAdd = fields.length + 1 < bookingConfig.maxVehicles;

  return (
    <div className="grid gap-4">
      <AnimatePresence initial={false}>
        {fields.map((field, i) => (
          <motion.fieldset
            key={field.id}
            initial={reduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: duration.base, ease: ease.out }}
            className="grid gap-5 rounded-md border bg-(--accent)/40 p-4 sm:grid-cols-3"
          >
            <legend className="text-primary px-1 text-sm font-semibold">
              Vehicle {i + 2}
            </legend>
            <FormField
              control={control}
              name={`additionalVehicles.${i}.vehicleType`}
              render={({ field: f }) => (
                <FormItem className="sm:col-span-3">
                  <FormLabel className="text-foreground text-sm font-semibold">
                    Vehicle type<span aria-hidden="true">*</span>
                  </FormLabel>
                  <Select value={f.value ?? ""} onValueChange={f.onChange}>
                    <FormControl>
                      <SelectTrigger
                        className="h-12! w-full"
                        onBlur={f.onBlur}
                        ref={f.ref}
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
              name={`additionalVehicles.${i}.year`}
              label="Year"
              placeholder="e.g., 2021"
              inputMode="numeric"
              maxLength={4}
              required
            />
            <TextField
              control={control}
              name={`additionalVehicles.${i}.make`}
              label="Make"
              placeholder="e.g., Honda"
              required
            />
            <TextField
              control={control}
              name={`additionalVehicles.${i}.model`}
              label="Model"
              placeholder="e.g., Accord"
              required
            />
            <TextField
              control={control}
              name={`additionalVehicles.${i}.color`}
              label="Colour (optional)"
              placeholder="e.g., Blue"
            />
            <TextField
              control={control}
              name={`additionalVehicles.${i}.vin`}
              label="VIN (Suggested)"
              placeholder="17 characters"
              maxLength={17}
              className="sm:col-span-2"
            />
            <div className="sm:col-span-3">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => remove(i)}
                className="text-destructive"
              >
                <Trash2 />
                Remove vehicle {i + 2}
              </Button>
            </div>
          </motion.fieldset>
        ))}
      </AnimatePresence>

      {canAdd && (
        <Button
          type="button"
          variant="outline"
          className="w-fit"
          onClick={() => append(emptyExtraVehicle)}
        >
          <Plus />
          Add another vehicle
        </Button>
      )}
    </div>
  );
}
