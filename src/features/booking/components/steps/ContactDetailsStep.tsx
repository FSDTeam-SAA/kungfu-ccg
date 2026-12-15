"use client";

import { useEffect, useRef } from "react";
import { RadioGroup } from "radix-ui";
import { Check } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { bookingConfig } from "../../config";
import { bookingContent, fill } from "../../content";
import { formatUsd } from "../../format";
import { cn } from "@/lib/utils";
import {
  emptyContact,
  scheduleContactSchema,
  type ScheduleContactFormValues,
  type ShipmentFormValues,
} from "../../schemas";
import { useBookingStore } from "../../store/booking.store";
import { TextField } from "../fields/TextField";
import { StepActions, StepCard } from "../StepCard";
import { LocationCard } from "./DetailsStep";

const copy = bookingContent.steps.contact;
const windowCopy = bookingContent.pickupWindow;

function SpeedOption({
  value,
  title,
  body,
  price,
}: {
  value: "standard" | "expedite";
  title: string;
  body: string;
  price: string;
}) {
  return (
    <RadioGroup.Item
      value={value}
      className={cn(
        "group flex min-h-16 gap-3 rounded-md border p-4 text-left outline-none transition-colors",
        "hover:border-primary/60 focus-visible:ring-ring/50 focus-visible:ring-[3px]",
        "data-[state=checked]:border-primary data-[state=checked]:bg-accent data-[state=checked]:border-2",
      )}
    >
      <span className="border-input group-data-[state=checked]:border-primary mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border">
        <RadioGroup.Indicator className="bg-primary size-2 rounded-full" />
      </span>
      <span className="grid flex-1 gap-0.5">
        <span className="flex items-start justify-between gap-2 text-sm font-medium">
          {title}
          <span className="text-primary font-semibold">{price}</span>
        </span>
        <span className="text-muted-foreground text-xs">{body}</span>
      </span>
      <Check className="text-primary hidden size-4 group-data-[state=checked]:block" />
    </RadioGroup.Item>
  );
}

/**
 * Standard 1–5 days, or Expedite 1–2 days for a premium. Saved straight to the
 * shipment: the price panel re-quotes, so the change shows right away.
 */
function PickupWindowCard() {
  const shipment = useBookingStore((s) => s.shipment);
  const saveShipment = useBookingStore((s) => s.saveShipment);
  if (!shipment) return null;
  return (
    <StepCard title={windowCopy.title} description={windowCopy.description}>
      <RadioGroup.Root
        value={shipment.pickupSpeed ?? "standard"}
        onValueChange={(v) =>
          saveShipment({
            ...shipment,
            pickupSpeed: v as "standard" | "expedite",
          })
        }
        aria-label={windowCopy.title}
        className="grid gap-3 sm:grid-cols-2"
      >
        <SpeedOption
          value="standard"
          title={windowCopy.standardTitle}
          body={fill(windowCopy.standardBody, {
            days: bookingConfig.pickup.standardDays,
          })}
          price={windowCopy.standardPrice}
        />
        <SpeedOption
          value="expedite"
          title={windowCopy.expediteTitle}
          body={fill(windowCopy.expediteBody, {
            days: bookingConfig.pickup.expediteDays,
          })}
          price={`+${formatUsd(bookingConfig.pricing.expediteUsd)}`}
        />
      </RadioGroup.Root>
    </StepCard>
  );
}

function defaults(
  shipment: ShipmentFormValues | null,
  saved: Pick<ScheduleContactFormValues, "pickup" | "delivery"> | null,
  contact: ReturnType<typeof useBookingStore.getState>["contact"],
): ScheduleContactFormValues {
  const base = contact ?? emptyContact;
  const person = {
    contactName: "",
    contactPhone: "",
    secondaryName: "",
    secondaryPhone: "",
  };
  return {
    ...base,
    pickup: saved?.pickup ?? {
      ...person,
      locationType: "residential",
      address: shipment?.pickupLocation ?? "",
      timeAvailable: "",
      pickupWindow: "",
    },
    delivery: saved?.delivery ?? {
      ...person,
      locationType: shipment?.deliveryLocationType ?? "residential",
      address: shipment?.deliveryLocation ?? "",
    },
  };
}

/** Step 2 of 3: schedule (pickup details) and who to contact. */
export function ContactDetailsStep() {
  const shipment = useBookingStore((s) => s.shipment);
  const contact = useBookingStore((s) => s.contact);
  const details = useBookingStore((s) => s.details);
  const saveContact = useBookingStore((s) => s.saveContact);
  const saveDetails = useBookingStore((s) => s.saveDetails);
  const back = useBookingStore((s) => s.back);
  const next = useBookingStore((s) => s.next);

  const form = useForm<ScheduleContactFormValues>({
    resolver: zodResolver(scheduleContactSchema),
    defaultValues: defaults(shipment, details, contact),
    mode: "onTouched",
  });

  // The customer is usually also the on-site contact: copy their name and
  // phone into any pickup/delivery contact the customer hasn't edited.
  const [first, last, phone] = useWatch({
    control: form.control,
    name: ["firstName", "lastName", "phone"],
  });
  const lastAuto = useRef({ name: "", phone: "" });
  useEffect(() => {
    const name = `${first} ${last}`.trim();
    for (const kind of ["pickup", "delivery"] as const) {
      const curName = form.getValues(`${kind}.contactName`);
      if (curName === "" || curName === lastAuto.current.name) {
        form.setValue(`${kind}.contactName`, name);
      }
      const curPhone = form.getValues(`${kind}.contactPhone`);
      if (curPhone === "" || curPhone === lastAuto.current.phone) {
        form.setValue(`${kind}.contactPhone`, phone);
      }
    }
    lastAuto.current = { name, phone };
  }, [first, last, phone, form]);

  const onSubmit = ({
    pickup,
    delivery,
    ...contactValues
  }: ScheduleContactFormValues) => {
    saveContact(contactValues);
    saveDetails({ pickup, delivery });
    next();
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        noValidate
        className="grid gap-6"
      >
        <PickupWindowCard />

        <StepCard title={copy.title} description={copy.description}>
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField
              control={form.control}
              name="firstName"
              label="First name"
              placeholder="e.g., Emily"
              autoComplete="given-name"
              required
            />
            <TextField
              control={form.control}
              name="lastName"
              label="Last name"
              placeholder="e.g., Smith"
              autoComplete="family-name"
              required
            />
            <TextField
              control={form.control}
              name="email"
              label="Email"
              type="email"
              inputMode="email"
              placeholder="e.g., name@example.com"
              autoComplete="email"
              required
            />
            <TextField
              control={form.control}
              name="phone"
              label="Phone number"
              type="tel"
              inputMode="tel"
              placeholder="(555) 555-5555"
              autoComplete="tel"
              required
            />
          </div>
          <FormField
            control={form.control}
            name="smsConsent"
            render={({ field }) => (
              <FormItem className="flex items-start gap-3">
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={(v) => field.onChange(v === true)}
                    onBlur={field.onBlur}
                    ref={field.ref}
                    className="mt-0.5"
                  />
                </FormControl>
                <FormLabel className="text-muted-foreground text-xs leading-relaxed font-normal">
                  {copy.smsConsent}
                </FormLabel>
              </FormItem>
            )}
          />
        </StepCard>

        <LocationCard
          control={form.control}
          kind="pickup"
          title="Pickup Information"
          initiallyShowExtra={!!details?.pickup.secondaryName}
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
          initiallyShowExtra={!!details?.delivery.secondaryName}
        />

        <StepActions onBack={back} nextLabel={copy.submit} />
      </form>
    </Form>
  );
}
