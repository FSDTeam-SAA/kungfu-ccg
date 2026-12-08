"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { siteContent } from "@/components/layout/site-content";
import { bookingContent } from "../../content";
import { useCreateQuote } from "../../hooks/useBookingApi";
import { toShipmentPayload } from "../../payload";
import {
  contactSchema,
  emptyContact,
  type ContactFormValues,
} from "../../schemas";
import { useBookingStore } from "../../store/booking.store";
import { TextField } from "../fields/TextField";
import { StepActions, StepCard } from "../StepCard";

const copy = bookingContent.steps.contact;

export function ContactStep() {
  const saved = useBookingStore((s) => s.contact);
  const back = useBookingStore((s) => s.back);
  const next = useBookingStore((s) => s.next);
  const saveContact = useBookingStore((s) => s.saveContact);
  const setQuote = useBookingStore((s) => s.setQuote);
  const createQuote = useCreateQuote();

  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: saved ?? emptyContact,
    mode: "onTouched",
  });

  const onSubmit = async (values: ContactFormValues) => {
    saveContact(values);
    // saveContact clears the quote only if something changed.
    const { shipment, quote, offer } = useBookingStore.getState();
    if (quote) {
      next();
      return;
    }
    if (!shipment) {
      back();
      return;
    }
    try {
      // The landing offer travels with the quote, so its timer doesn't restart.
      const newQuote = await createQuote.mutateAsync({
        shipment: toShipmentPayload(shipment),
        contact: values,
        offerId: offer?.id ?? null,
      });
      setQuote(newQuote);
      next();
    } catch {
      toast.error(bookingContent.errors.quote);
    }
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        noValidate
        className="grid gap-6"
      >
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
              placeholder="e.g., name@example.com"
              autoComplete="email"
              required
            />
            <TextField
              control={form.control}
              name="phone"
              label="Phone number"
              type="tel"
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

          {createQuote.isError && (
            <p role="alert" className="text-destructive text-sm">
              {bookingContent.errors.quote}{" "}
              <a href={siteContent.phoneHref} className="font-semibold underline">
                {siteContent.phoneDisplay}
              </a>
            </p>
          )}
        </StepCard>

        <StepActions
          onBack={back}
          nextLabel={copy.submit}
          pending={createQuote.isPending}
        />
      </form>
    </Form>
  );
}
