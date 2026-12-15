"use client";

import { Button } from "@/components/ui/button";
import { bookingContent } from "../../content";
import { describeShipment, describeVehicles } from "../../format";
import { useBookingStore } from "../../store/booking.store";
import { StepCard } from "../StepCard";
import { PaymentStep } from "./PaymentStep";

const copy = bookingContent.review;

function Row({
  label,
  children,
  step,
}: {
  label: string;
  children: React.ReactNode;
  step: number;
}) {
  const goTo = useBookingStore((s) => s.goTo);
  return (
    <div className="grid gap-1 border-b pb-3 last:border-b-0 last:pb-0 sm:grid-cols-[8rem_1fr_auto] sm:items-start sm:gap-4">
      <dt className="text-muted-foreground text-sm">{label}</dt>
      <dd className="text-sm">{children}</dd>
      <Button
        type="button"
        variant="link"
        size="sm"
        className="h-auto justify-self-start p-0 sm:justify-self-end"
        onClick={() => goTo(step)}
      >
        {copy.edit}
        <span className="sr-only"> {label}</span>
      </Button>
    </div>
  );
}

/** Step 3 of 3: read-only summary with Edit links, then payment. */
export function ReviewPayStep() {
  const shipment = useBookingStore((s) => s.shipment);
  const contact = useBookingStore((s) => s.contact);
  const details = useBookingStore((s) => s.details);

  return (
    <div className="grid gap-6">
      {shipment && contact && details && (
        <StepCard title={copy.title} description={copy.description}>
          <dl className="grid gap-3">
            <Row label={copy.vehicle} step={0}>
              {shipment.category === "vehicle" ? (
                <ul className="grid gap-1">
                  {describeVehicles(shipment).map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                  <li className="text-muted-foreground">
                    {describeShipment(shipment)
                      .split(" · ")
                      .slice(-2)
                      .join(" · ")}
                  </li>
                </ul>
              ) : (
                describeShipment(shipment)
              )}
            </Row>
            <Row label={copy.route} step={0}>
              {details.pickup.address} → {details.delivery.address}
              <span className="text-muted-foreground block">
                Delivery: {details.delivery.locationType}
              </span>
            </Row>
            <Row label={copy.schedule} step={1}>
              {shipment.pickupSpeed === "expedite"
                ? copy.pickupSpeedExpedite
                : copy.pickupSpeedStandard}
              <span className="text-muted-foreground block">
                From {shipment.availableDate}
                {details.pickup.timeAvailable &&
                  `, ${details.pickup.timeAvailable}`}
                {details.pickup.pickupWindow &&
                  ` · ${details.pickup.pickupWindow}`}
              </span>
            </Row>
            <Row label={copy.contacts} step={1}>
              {contact.firstName} {contact.lastName} · {contact.email} ·{" "}
              {contact.phone}
            </Row>
          </dl>
        </StepCard>
      )}
      <PaymentStep />
    </div>
  );
}
