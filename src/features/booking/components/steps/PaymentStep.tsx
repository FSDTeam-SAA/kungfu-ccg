"use client";

import { useForm, useWatch, type Control } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Info,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { RadioGroup } from "radix-ui";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { siteContent } from "@/components/layout/site-content";
import { cn } from "@/lib/utils";
import {
  ADVANCE_PRESETS,
  DEFAULT_ADVANCE_PERCENT,
  FULL_PAY_DISCOUNT_RATE,
  MIN_ADVANCE_PERCENT,
  US_STATES,
} from "../../constants";
import { bookingContent, fill } from "../../content";
import { formatUsd } from "../../format";
import { useCreateOrder } from "../../hooks/useBookingApi";
import { isSafePaymentUrl } from "../../payload";
import { calculatePayment, type PaymentBreakdown } from "../../pricing";
import { paymentSchema, type PaymentFormValues } from "../../schemas";
import { useBookingStore } from "../../store/booking.store";
import type { Quote } from "../../types";
import { TextField } from "../fields/TextField";

const copy = bookingContent.steps.payment;
const savePercent = `${Math.round(FULL_PAY_DISCOUNT_RATE * 100)}%`;

/** Figma "Forms Option 2" — Complete Your Payment. */
export function PaymentStep() {
  const quote = useBookingStore((s) => s.quote);
  const details = useBookingStore((s) => s.details);
  const saved = useBookingStore((s) => s.payment);
  const savePayment = useBookingStore((s) => s.savePayment);
  const setOrderId = useBookingStore((s) => s.setOrderId);
  const back = useBookingStore((s) => s.back);
  const createOrder = useCreateOrder();

  const form = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      billingAddress: details?.pickup.address ?? "",
      city: "",
      zip: "",
      plan: "installments",
      advancePercent: String(DEFAULT_ADVANCE_PERCENT),
      ...saved,
      acceptTerms: false,
    },
    mode: "onTouched",
  });

  const plan = useWatch({ control: form.control, name: "plan" });
  const advancePercent = useWatch({
    control: form.control,
    name: "advancePercent",
  });

  if (!quote || !details) return null; // guarded by BookingFlow

  const breakdown = calculatePayment(quote.total, plan, Number(advancePercent));

  const onSubmit = async ({ acceptTerms, ...values }: PaymentFormValues) => {
    savePayment(values);
    try {
      const order = await createOrder.mutateAsync({
        quoteId: quote.id,
        details,
        billing: {
          billingAddress: values.billingAddress,
          city: values.city,
          state: values.state,
          zip: values.zip,
          country: "US",
        },
        payment: {
          plan: values.plan,
          advancePercent:
            values.plan === "installments" ? Number(values.advancePercent) : null,
        },
        acceptTerms: acceptTerms as true,
      });
      if (!isSafePaymentUrl(order.paymentUrl, window.location.origin)) {
        throw new Error("Unsafe payment URL");
      }
      setOrderId(order.id);
      // Hand off to the QuickBooks hosted payment page.
      window.location.assign(order.paymentUrl);
    } catch {
      toast.error(bookingContent.errors.order);
    }
  };

  const submit = form.handleSubmit(onSubmit);
  const payFullInstead = () => {
    form.setValue("plan", "full", { shouldDirty: true });
    void submit();
  };

  // Stay disabled after success while the browser navigates away.
  const busy = createOrder.isPending || createOrder.isSuccess;

  return (
    <Form {...form}>
      <form onSubmit={submit} noValidate className="grid gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-primary text-2xl font-bold sm:text-3xl">
            {copy.title}
          </h2>
          <span className="flex items-center gap-1.5 rounded-md bg-(--brand-success)/10 px-3 py-1.5 text-sm font-medium text-(--brand-success)">
            <ShieldCheck className="size-4" />
            {copy.secureBadge}
          </span>
        </div>

        <BillingFields control={form.control} />

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:items-start">
          <div className="grid gap-6">
            <PaymentOptionCard
              control={form.control}
              breakdown={breakdown}
            />
            {plan === "installments" && (
              <AdvancePaymentCard
                control={form.control}
                breakdown={breakdown}
                selectedPercent={advancePercent}
                onPick={(p) =>
                  form.setValue("advancePercent", String(p), {
                    shouldValidate: true,
                    shouldDirty: true,
                  })
                }
              />
            )}
            <PaymentProgressCard breakdown={breakdown} />
          </div>

          <div className="grid gap-6 lg:sticky lg:top-6">
            <BreakdownCard
              control={form.control}
              quote={quote}
              breakdown={breakdown}
              busy={busy}
              onPayFull={payFullInstead}
            />
            <TrustCard />
          </div>
        </div>

        {createOrder.isError && (
          <p role="alert" className="text-destructive text-sm">
            {bookingContent.errors.order}{" "}
            <a href={siteContent.phoneHref} className="font-semibold underline">
              {siteContent.phoneDisplay}
            </a>
          </p>
        )}

        <div>
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="min-w-28"
            onClick={back}
            disabled={busy}
          >
            <ArrowLeft />
            Back
          </Button>
        </div>
      </form>
    </Form>
  );
}

// ---------------------------------------------------------------------------

type C = Control<PaymentFormValues>;

function Card({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn("rounded-lg border bg-white p-5 shadow-sm sm:p-6", className)}
    >
      {children}
    </section>
  );
}

function CardHeading({
  title,
  description,
  aside,
}: {
  title: string;
  description?: string;
  aside?: React.ReactNode;
}) {
  return (
    <div className="mb-4 flex items-start justify-between gap-3">
      <div>
        <h3 className="text-lg font-semibold sm:text-xl">{title}</h3>
        {description && (
          <p className="text-muted-foreground text-sm">{description}</p>
        )}
      </div>
      {aside}
    </div>
  );
}

function BillingFields({ control }: { control: C }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <TextField
        control={control}
        name="billingAddress"
        label="Billing Address"
        autoComplete="billing street-address"
        className="sm:col-span-2"
        required
      />
      <TextField
        control={control}
        name="city"
        label="City"
        placeholder="San Francisco"
        autoComplete="billing address-level2"
        required
      />
      <TextField
        control={control}
        name="zip"
        label="Zip Code"
        placeholder="94103"
        inputMode="numeric"
        autoComplete="billing postal-code"
        required
      />
      <FormField
        control={control}
        name="state"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-foreground text-sm font-semibold">
              State<span aria-hidden="true">*</span>
            </FormLabel>
            <Select value={field.value ?? ""} onValueChange={field.onChange}>
              <FormControl>
                <SelectTrigger
                  className="h-12! w-full"
                  onBlur={field.onBlur}
                  ref={field.ref}
                >
                  <SelectValue placeholder="Choose a state" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {US_STATES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />
      <div className="grid gap-2">
        <span className="text-sm font-semibold">Country</span>
        <Input value="United States" readOnly className="h-12 bg-muted" />
      </div>
    </div>
  );
}

function PaymentOptionCard({
  control,
  breakdown,
}: {
  control: C;
  breakdown: PaymentBreakdown;
}) {
  return (
    <Card>
      <CardHeading title={copy.optionTitle} description={copy.optionDescription} />
      <FormField
        control={control}
        name="plan"
        render={({ field }) => (
          <RadioGroup.Root
            value={field.value}
            onValueChange={field.onChange}
            aria-label={copy.optionTitle}
            className="grid gap-3 sm:grid-cols-2"
          >
            <PlanOption
              value="full"
              title={copy.fullTitle}
              description={fill(copy.fullDescription, {
                total: formatUsd(breakdown.orderTotal),
              })}
              amount={formatUsd(breakdown.fullPayAmount)}
              badge={`Save ${savePercent}`}
            />
            <PlanOption
              value="installments"
              title={copy.installmentsTitle}
              description={copy.installmentsDescription}
              amount={`From ${formatUsd(
                (breakdown.orderTotal * MIN_ADVANCE_PERCENT) / 100,
              )} today`}
            />
          </RadioGroup.Root>
        )}
      />
    </Card>
  );
}

function PlanOption({
  value,
  title,
  description,
  amount,
  badge,
}: {
  value: string;
  title: string;
  description: string;
  amount: string;
  badge?: string;
}) {
  return (
    <RadioGroup.Item
      value={value}
      className={cn(
        "group relative flex gap-3 rounded-md border p-4 text-left outline-none transition-colors",
        "hover:border-primary/60 focus-visible:ring-ring/50 focus-visible:ring-[3px]",
        "data-[state=checked]:border-primary data-[state=checked]:bg-accent data-[state=checked]:border-2",
      )}
    >
      <span className="border-input group-data-[state=checked]:border-primary mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border">
        <RadioGroup.Indicator className="bg-primary size-2 rounded-full" />
      </span>
      <span className="grid flex-1 gap-0.5">
        <span className="flex items-start justify-between gap-2">
          <span className="text-sm font-medium">{title}</span>
          {badge && (
            <span className="rounded bg-(--brand-success)/10 px-2 py-0.5 text-xs font-medium text-(--brand-success)">
              {badge}
            </span>
          )}
          <Check className="text-primary hidden size-4 group-data-[state=checked]:block" />
        </span>
        <span className="text-muted-foreground text-xs">{description}</span>
        <span className="text-primary mt-1 text-base font-medium">{amount}</span>
      </span>
    </RadioGroup.Item>
  );
}

function AdvancePaymentCard({
  control,
  breakdown,
  selectedPercent,
  onPick,
}: {
  control: C;
  breakdown: PaymentBreakdown;
  selectedPercent: string;
  onPick: (percent: number) => void;
}) {
  return (
    <Card>
      <CardHeading
        title={copy.advanceTitle}
        description={fill(copy.advanceDescription, {
          total: formatUsd(breakdown.orderTotal),
        })}
        aside={
          <span className="text-primary text-sm whitespace-nowrap">
            {breakdown.paidPercent}% selected
          </span>
        }
      />

      <div
        className="grid gap-3 sm:grid-cols-3"
        role="group"
        aria-label="Advance payment presets"
      >
        {ADVANCE_PRESETS.map((preset) => {
          const active = selectedPercent === String(preset.percent);
          return (
            <button
              key={preset.percent}
              type="button"
              aria-pressed={active}
              onClick={() => onPick(preset.percent)}
              className={cn(
                "grid gap-0.5 rounded-md border p-4 text-center outline-none transition-colors",
                "hover:border-primary/60 focus-visible:ring-ring/50 focus-visible:ring-[3px]",
                active && "border-primary bg-accent border-2",
              )}
            >
              <span className="text-xl font-semibold">{preset.percent}%</span>
              <span className="text-muted-foreground text-xs">
                {formatUsd((breakdown.orderTotal * preset.percent) / 100)}
              </span>
              <span className="text-sm uppercase">{preset.label}</span>
            </button>
          );
        })}
      </div>

      <FormField
        control={control}
        name="advancePercent"
        render={({ field }) => (
          <FormItem className="mt-4">
            <FormLabel className="text-sm font-normal">{copy.customLabel}</FormLabel>
            <div className="flex items-center gap-3">
              <div className="relative flex-1">
                <FormControl>
                  <Input
                    {...field}
                    inputMode="numeric"
                    maxLength={3}
                    className="h-11 pr-8"
                  />
                </FormControl>
                <span className="text-muted-foreground absolute top-1/2 right-3 -translate-y-1/2 text-sm">
                  %
                </span>
              </div>
              <span className="text-muted-foreground">=</span>
              <span className="bg-muted rounded-md px-3 py-2.5 text-sm font-medium tabular-nums">
                {formatUsd(breakdown.dueToday)}
              </span>
            </div>
            <FormMessage />
            <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
              <Info className="size-3.5" />
              {fill(copy.minimumNote, { min: MIN_ADVANCE_PERCENT })}
            </p>
          </FormItem>
        )}
      />
    </Card>
  );
}

function PaymentProgressCard({ breakdown }: { breakdown: PaymentBreakdown }) {
  const today = new Date().toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const remainingPercent = 100 - breakdown.paidPercent;

  return (
    <Card>
      <CardHeading
        title={copy.progressTitle}
        description={copy.progressDescription}
        aside={
          <span className="flex items-center gap-1 rounded bg-(--brand-success)/10 px-2 py-0.5 text-xs text-(--brand-success)">
            <CheckCircle2 className="size-3.5" />
            {copy.progressBadge}
          </span>
        }
      />
      <div className="flex justify-between text-sm">
        <span className="text-primary">{breakdown.paidPercent}% Paid</span>
        <span className="text-muted-foreground">{remainingPercent}% Remaining</span>
      </div>
      <div
        className="bg-muted mt-2 h-2 overflow-hidden rounded-full"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={breakdown.paidPercent}
        aria-label="Share of the order paid today"
      >
        <div
          className="bg-primary h-full rounded-full transition-[width]"
          style={{ width: `${breakdown.paidPercent}%` }}
        />
      </div>
      <dl className="mt-4 grid grid-cols-3 gap-3 text-sm">
        <ProgressFigure
          dot="bg-(--brand-success)"
          label="Paid"
          value={formatUsd(breakdown.dueToday)}
          note={today}
          valueClassName="text-(--brand-success)"
        />
        <ProgressFigure
          dot="bg-muted-foreground/40"
          label="Remaining"
          value={formatUsd(breakdown.remaining)}
          note="Due on delivery"
        />
        <ProgressFigure
          dot="bg-primary"
          label="Total"
          value={formatUsd(
            breakdown.plan === "full" ? breakdown.fullPayAmount : breakdown.orderTotal,
          )}
          note="Order total"
        />
      </dl>
    </Card>
  );
}

function ProgressFigure({
  dot,
  label,
  value,
  note,
  valueClassName,
}: {
  dot: string;
  label: string;
  value: string;
  note: string;
  valueClassName?: string;
}) {
  return (
    <div>
      <dt className="text-muted-foreground flex items-center gap-1.5 text-xs">
        <span className={cn("size-1.5 rounded-full", dot)} aria-hidden="true" />
        {label}
      </dt>
      <dd className={cn("text-lg", valueClassName)}>{value}</dd>
      <dd className="text-muted-foreground text-xs">{note}</dd>
    </div>
  );
}

function BreakdownCard({
  control,
  quote,
  breakdown,
  busy,
  onPayFull,
}: {
  control: C;
  quote: Quote;
  breakdown: PaymentBreakdown;
  busy: boolean;
  onPayFull: () => void;
}) {
  const offerClaimed = quote.offer?.status === "claimed";
  const installments = breakdown.plan === "installments";

  return (
    <Card>
      <h3 className="text-base font-medium">{copy.breakdownTitle}</h3>
      <dl className="mt-4 divide-y text-sm">
        <BreakdownRow
          label="Shipping price"
          value={formatUsd(quote.price)}
        />
        {offerClaimed && quote.offer && (
          <BreakdownRow
            label="Limited offer"
            note={`${formatUsd(quote.offer.amount)} discount claimed`}
            value={`−${formatUsd(quote.offer.amount)}`}
            valueClassName="text-(--brand-success)"
          />
        )}
        {installments ? (
          <>
            <BreakdownRow
              label="Advance Payment"
              note={`${breakdown.paidPercent}% of total`}
              value={formatUsd(breakdown.dueToday)}
              valueClassName="text-primary"
            />
            <BreakdownRow
              label="Remaining Balance"
              note="Due on delivery"
              value={formatUsd(breakdown.remaining)}
            />
          </>
        ) : (
          <BreakdownRow
            label="Pay-in-full saving"
            note={`${savePercent} off`}
            value={`−${formatUsd(breakdown.fullPaySavings)}`}
            valueClassName="text-(--brand-success)"
          />
        )}
        <BreakdownRow label="Service Fee" note="Included" value={formatUsd(0)} />
        <BreakdownRow
          label="Order Total"
          value={formatUsd(installments ? breakdown.orderTotal : breakdown.fullPayAmount)}
          valueClassName="text-primary text-base font-semibold"
        />
      </dl>

      <FormField
        control={control}
        name="acceptTerms"
        render={({ field }) => (
          <FormItem className="mt-4">
            <div className="flex items-start gap-2.5">
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={(v) => field.onChange(v === true)}
                  onBlur={field.onBlur}
                  ref={field.ref}
                  className="mt-0.5"
                />
              </FormControl>
              <FormLabel className="text-xs font-normal">
                {copy.termsPrefix}{" "}
                <a
                  href={copy.termsHref}
                  target="_blank"
                  rel="noreferrer"
                  className="underline"
                >
                  {copy.termsLink}
                </a>
              </FormLabel>
            </div>
            <FormMessage />
          </FormItem>
        )}
      />

      <div className="mt-4 grid gap-2">
        <Button type="submit" size="lg" disabled={busy}>
          {busy && <Loader2 className="animate-spin" />}
          {copy.payNow} · {formatUsd(breakdown.dueToday)}
        </Button>
        {installments && (
          <Button
            type="button"
            size="lg"
            variant="secondary"
            className="bg-primary/45 text-primary-foreground hover:bg-primary/60"
            onClick={onPayFull}
            disabled={busy}
          >
            {copy.payFullInstead} — {formatUsd(breakdown.fullPayAmount)}
          </Button>
        )}
        <p className="text-muted-foreground text-center text-xs">
          {copy.redirectNote}
        </p>
      </div>
    </Card>
  );
}

function BreakdownRow({
  label,
  note,
  value,
  valueClassName,
}: {
  label: string;
  note?: string;
  value: string;
  valueClassName?: string;
}) {
  return (
    <div className="flex items-start justify-between gap-3 py-3">
      <dt>
        {label}
        {note && <span className="text-muted-foreground block text-xs">{note}</span>}
      </dt>
      <dd className={cn("tabular-nums", valueClassName)}>{value}</dd>
    </div>
  );
}

function TrustCard() {
  return (
    <Card>
      <p className="flex items-center gap-2 text-sm font-medium">
        <ShieldCheck className="size-4 text-(--brand-success)" />
        {copy.trustTitle}
      </p>
      <ul className="text-muted-foreground mt-3 grid gap-2 text-xs">
        {copy.trustPoints.map((point) => (
          <li key={point} className="flex items-center gap-2">
            <Check className="size-3.5 text-(--brand-success)" />
            {point}
          </li>
        ))}
      </ul>
      <div className="mt-4 flex items-center justify-between gap-3 border-t pt-3">
        <span className="text-muted-foreground text-xs">
          {copy.acceptedMethodsLabel}
        </span>
        <ul className="flex gap-1.5" aria-label={copy.acceptedMethodsLabel}>
          {copy.acceptedMethods.map((m) => (
            <li
              key={m}
              className="rounded border px-1.5 py-0.5 text-[0.65rem] font-semibold"
            >
              {m}
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}
