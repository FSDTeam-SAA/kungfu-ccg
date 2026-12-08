"use client";

import type { ReactNode } from "react";
import type { Control, FieldPath, FieldValues } from "react-hook-form";
import { RadioGroup } from "radix-ui";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { cn } from "@/lib/utils";

export interface ChoiceOption {
  value: string;
  label: string;
  hint?: string;
  icon?: ReactNode;
}

interface ChoiceFieldProps<T extends FieldValues> {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  options: readonly ChoiceOption[];
  required?: boolean;
  /** "cards" = bordered tiles (Figma category selector); "inline" = radios. */
  variant?: "cards" | "inline";
  columns?: 2 | 3;
  className?: string;
  /** Visually hide the label (it stays available to screen readers). */
  hideLabel?: boolean;
}

/** Single-choice radio group rendered as tiles or inline radios. */
export function ChoiceField<T extends FieldValues>({
  control,
  name,
  label,
  options,
  required,
  variant = "inline",
  columns = 2,
  className,
  hideLabel,
}: ChoiceFieldProps<T>) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className={className}>
          <FormLabel
            className={cn(
              "text-foreground text-sm font-semibold",
              hideLabel && "sr-only",
            )}
          >
            {label}
            {required && <span aria-hidden="true">*</span>}
          </FormLabel>
          <FormControl>
            <RadioGroup.Root
              value={field.value ?? ""}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
              ref={field.ref}
              name={field.name}
              aria-required={required}
              className={cn(
                variant === "cards"
                  ? cn(
                      "grid gap-3",
                      columns === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2",
                    )
                  : "flex flex-wrap gap-x-6 gap-y-2",
              )}
            >
              {options.map((option) =>
                variant === "cards" ? (
                  <RadioGroup.Item
                    key={option.value}
                    value={option.value}
                    className={cn(
                      "border-input flex min-h-20 flex-col items-center justify-center gap-1 rounded-md border bg-white px-4 py-3 text-center transition-colors outline-none",
                      "hover:border-primary/60 focus-visible:ring-ring/50 focus-visible:ring-[3px]",
                      "data-[state=checked]:border-primary data-[state=checked]:bg-accent data-[state=checked]:border-2",
                    )}
                  >
                    {option.icon && (
                      <span className="text-primary" aria-hidden="true">
                        {option.icon}
                      </span>
                    )}
                    <span className="text-sm font-semibold">
                      {option.label}
                    </span>
                    {option.hint && (
                      <span className="text-muted-foreground text-xs uppercase">
                        {option.hint}
                      </span>
                    )}
                  </RadioGroup.Item>
                ) : (
                  <label
                    key={option.value}
                    className="flex cursor-pointer items-center gap-2 text-sm"
                  >
                    <RadioGroup.Item
                      value={option.value}
                      className="border-input data-[state=checked]:border-primary focus-visible:ring-ring/50 flex size-4 items-center justify-center rounded-full border outline-none focus-visible:ring-[3px]"
                    >
                      <RadioGroup.Indicator className="bg-primary size-2 rounded-full" />
                    </RadioGroup.Item>
                    {option.label}
                  </label>
                ),
              )}
            </RadioGroup.Root>
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
