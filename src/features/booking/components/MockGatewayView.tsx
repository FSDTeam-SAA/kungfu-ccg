"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getMockCharge, settleMockPayment } from "../api/booking.mock";
import { bookingContent } from "../content";
import { formatUsd } from "../format";

const noop = () => () => {};

/**
 * DEVELOPMENT ONLY. Stands in for the QuickBooks hosted payment page so the
 * booking → payment → confirmation round trip can be clicked through.
 * It deliberately collects no card details: it only simulates the outcome
 * the QuickBooks webhook would report to the backend.
 */
export function MockGatewayView() {
  const router = useRouter();
  const orderId = useSearchParams().get("orderId") ?? "";
  // sessionStorage is client-only; read it without a hydration mismatch.
  const charge = useSyncExternalStore(
    noop,
    () => (orderId ? JSON.stringify(getMockCharge(orderId)) : "null"),
    () => "pending",
  );
  const [busy, setBusy] = useState(false);

  if (charge === "pending") return null;
  const parsed = JSON.parse(charge) as ReturnType<typeof getMockCharge>;

  const settle = (succeeded: boolean) => {
    setBusy(true);
    settleMockPayment(orderId, succeeded);
    router.replace(`/confirmation?orderId=${encodeURIComponent(orderId)}`);
  };

  return (
    <div className="container mx-auto max-w-md py-16">
      <div className="rounded-lg border bg-white p-6 shadow-sm">
        <p className="rounded bg-amber-100 px-3 py-2 text-xs text-amber-900">
          Mock gateway: stands in for the{" "}
          {bookingContent.steps.payment.gatewayName} hosted payment page while
          the backend integration is built. No card details are collected.
        </p>

        <h2 className="mt-5 flex items-center gap-2 text-xl font-semibold">
          <Lock className="size-5" />
          {bookingContent.steps.payment.gatewayName}
        </h2>

        {parsed ? (
          <>
            <dl className="mt-4 grid gap-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Order</dt>
                <dd className="font-mono">{parsed.order.id}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Amount due today</dt>
                <dd className="text-primary text-lg font-semibold">
                  {formatUsd(parsed.dueToday)}
                </dd>
              </div>
            </dl>
            <div className="mt-6 grid gap-2">
              <Button size="lg" onClick={() => settle(true)} disabled={busy}>
                Simulate successful payment
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => settle(false)}
                disabled={busy}
              >
                Simulate failed payment
              </Button>
            </div>
          </>
        ) : (
          <p className="text-muted-foreground mt-4 text-sm">
            Order not found in this browser session.
          </p>
        )}

        <Link href="/" className="mt-4 block text-center text-sm underline">
          Cancel and return to checkout
        </Link>
      </div>
    </div>
  );
}
