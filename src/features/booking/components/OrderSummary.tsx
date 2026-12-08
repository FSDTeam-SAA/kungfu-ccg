import { categoryLabel, describeShipment, formatUsd } from "../format";
import type { ShipmentFormValues } from "../schemas";
import type { Quote } from "../types";

export function OrderSummary({
  quote,
  shipment,
}: {
  quote: Quote;
  shipment: ShipmentFormValues;
}) {
  const claimed = quote.offer?.status === "claimed";

  return (
    <aside className="rounded-lg border bg-white p-5 shadow-sm sm:p-6">
      <h3 className="text-primary text-lg font-semibold">Order Summary</h3>

      <dl className="mt-4 grid gap-3 text-sm">
        <Row label="Shipping" value={categoryLabel(quote.category)} />
        <Row label="Details" value={describeShipment(shipment)} />
        <Row
          label="Route"
          value={`${shipment.pickupLocation} → ${shipment.deliveryLocation}`}
        />
        <Row label="Available from" value={shipment.availableDate} />
      </dl>

      <dl className="mt-5 grid gap-2 border-t pt-4 text-sm">
        <Row label="Shipping price" value={formatUsd(quote.price)} />
        {claimed && quote.offer && (
          <Row
            label="Limited offer"
            value={`−${formatUsd(quote.offer.amount)}`}
            valueClassName="text-(--brand-success) font-semibold"
          />
        )}
        <div className="flex items-baseline justify-between border-t pt-3">
          <dt className="font-semibold">Total</dt>
          <dd className="text-primary text-2xl font-bold">
            {formatUsd(quote.total)}
          </dd>
        </div>
      </dl>
    </aside>
  );
}

function Row({
  label,
  value,
  valueClassName,
}: {
  label: string;
  value: string;
  valueClassName?: string;
}) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={valueClassName ?? "text-right"}>{value}</dd>
    </div>
  );
}
