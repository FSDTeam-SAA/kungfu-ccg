"use client";

import { useEffect, useId, useRef, useState } from "react";
import type {
  Control,
  ControllerRenderProps,
  FieldPath,
  FieldValues,
} from "react-hook-form";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  createSession,
  placesEnabled,
  preloadPlaces,
  resolveSuggestion,
  suggest,
  type AddressSuggestion,
} from "../../lib/places";

const MIN_CHARS = 4;
const DEBOUNCE_MS = 250;

interface AddressFieldProps<T extends FieldValues> {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  required?: boolean;
  placeholder?: string;
  description?: string;
  autoComplete?: string;
  className?: string;
}

/**
 * Address input with Google Places suggestions (US only). Without an API key,
 * or if Google can't be reached, it behaves as a normal text input. The value
 * is always validated by the same zod schema (full US street address).
 */
export function AddressField<T extends FieldValues>({
  control,
  name,
  label,
  required,
  placeholder,
  description,
  autoComplete,
  className,
}: AddressFieldProps<T>) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className={className}>
          <FormLabel className="text-foreground text-sm font-semibold">
            {label}
            {required && <span aria-hidden="true">*</span>}
          </FormLabel>
          <Combobox
            field={field}
            required={required}
            placeholder={placeholder}
            autoComplete={autoComplete}
          />
          {description && <FormDescription>{description}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

function Combobox<T extends FieldValues>({
  field,
  required,
  placeholder,
  autoComplete,
}: {
  field: ControllerRenderProps<T, FieldPath<T>>;
  required?: boolean;
  placeholder?: string;
  autoComplete?: string;
}) {
  const listId = useId();
  const enabled = placesEnabled();
  const [items, setItems] = useState<AddressSuggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const session = useRef<Promise<unknown> | null>(null);
  // Don't search again for the text we just wrote by picking a suggestion.
  const justPicked = useRef<string | null>(null);

  const value = String(field.value ?? "");

  useEffect(() => {
    if (!enabled || value.trim().length < MIN_CHARS) return;
    if (justPicked.current === value) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        session.current ??= createSession();
        const results = await suggest(value, await session.current);
        if (cancelled) return;
        setItems(results);
        setActive(-1);
        setOpen(results.length > 0);
      } catch {
        // Google unavailable: quietly fall back to plain typing.
        if (!cancelled) setItems([]);
      }
    }, DEBOUNCE_MS);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [value, enabled]);

  const pick = async (item: AddressSuggestion) => {
    setOpen(false);
    const address = await resolveSuggestion(item);
    justPicked.current = address;
    session.current = null; // a pick ends the billing session
    field.onChange(address);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!open || items.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (a + 1) % items.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (a <= 0 ? items.length - 1 : a - 1));
    } else if (e.key === "Enter" && active >= 0) {
      e.preventDefault(); // choose the suggestion instead of submitting
      void pick(items[active]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
    }
  };

  const showList = enabled && open && items.length > 0;

  return (
    <div className="relative">
      <FormControl>
        <Input
          {...field}
          value={value}
          placeholder={placeholder}
          autoComplete={enabled ? "off" : autoComplete}
          aria-required={required}
          className="h-12"
          {...(enabled && {
            role: "combobox",
            "aria-autocomplete": "list" as const,
            "aria-expanded": showList,
            "aria-controls": showList ? listId : undefined,
            "aria-activedescendant":
              showList && active >= 0 ? `${listId}-${active}` : undefined,
          })}
          onFocus={preloadPlaces}
          onKeyDown={onKeyDown}
          onChange={(e) => {
            justPicked.current = null;
            field.onChange(e);
          }}
          onBlur={() => {
            setOpen(false);
            field.onBlur();
          }}
        />
      </FormControl>

      {showList && (
        <ul
          id={listId}
          role="listbox"
          className="bg-popover absolute z-30 mt-1 w-full overflow-hidden rounded-md border shadow-lg"
        >
          {items.map((item, i) => (
            <li
              key={item.text}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              // mousedown (not click) so the input doesn't blur and close the list first
              onMouseDown={(e) => {
                e.preventDefault();
                void pick(item);
              }}
              className={cn(
                "min-h-11 cursor-pointer px-3 py-2.5 text-sm",
                i === active ? "bg-accent" : "hover:bg-accent/60",
              )}
            >
              {item.text}
            </li>
          ))}
          <li
            role="presentation"
            className="text-muted-foreground border-t px-3 py-1.5 text-right text-[0.65rem]"
          >
            Powered by Google
          </li>
        </ul>
      )}
      <p className="sr-only" role="status" aria-live="polite">
        {showList ? `${items.length} address suggestions available` : ""}
      </p>
    </div>
  );
}
