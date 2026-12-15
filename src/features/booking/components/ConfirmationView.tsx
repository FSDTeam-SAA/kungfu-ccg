"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Loader2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { siteContent } from "@/components/layout/site-content";
import { bookingContent } from "../content";
import { formatUsd } from "../format";
import { useOrderStatus } from "../hooks/useBookingApi";
import { useCelebrate } from "../hooks/useCelebrate";
import { useBookingStore } from "../store/booking.store";
import { DrawCheck, OrderIdReveal } from "./OrderIdReveal";
import { VideoPanel } from "./VideoPanel";

const copy = bookingContent.confirmation;

export function ConfirmationView() {
  const orderId = useSearchParams().get("orderId");
  const order = useOrderStatus(orderId);
  const status = order.data?.status;
  const celebrate = useCelebrate();

  // Paid: the booking is done, so clear the saved form for the next visit.
  // Not paid: keep it so "Return to payment" lands back on the review step.
  useEffect(() => {
    if (status === "paid") {
      void useBookingStore.persist.clearStorage();
      useBookingStore.getState().reset();
      celebrate(null, 0.5); // smaller second celebration (skipped for reduced motion)
    }
  }, [status, celebrate]);

  if (!orderId || order.isError) {
    return (
      <Message
        icon={<XCircle className="text-destructive size-12" />}
        title={copy.missingTitle}
        body={copy.missingBody}
        action={
          <Button asChild size="lg">
            <Link href="/">Start a new order</Link>
          </Button>
        }
      />
    );
  }

  if (order.isPending || status === "pending_payment") {
    return (
      <Message
        icon={<Loader2 className="text-primary size-12 animate-spin" />}
        title={copy.pendingTitle}
        body={copy.pendingBody}
        live
      />
    );
  }

  if (status === "cancelled" || status === "failed") {
    const failedVideo = bookingContent.videos.failed;
    const message = (
      <Message
        icon={<XCircle className="text-destructive size-12" />}
        title={copy.failedTitle}
        body={copy.failedBody}
        action={
          <Button asChild size="lg">
            <Link href="/?step=3">Return to payment</Link>
          </Button>
        }
      />
    );
    if (!failedVideo) return message;
    return (
      <div className="container mx-auto grid max-w-5xl gap-8 lg:grid-cols-2 lg:items-center">
        {message}
        <VideoPanel
          src={failedVideo.src}
          poster={failedVideo.poster}
          label={failedVideo.label}
          className="lg:aspect-video"
        />
      </div>
    );
  }

  const video = bookingContent.videos.thankYou;
  return (
    <div className="container mx-auto grid max-w-5xl gap-8 py-12 lg:grid-cols-2 lg:items-center">
      <div className="grid gap-4">
        <DrawCheck className="size-14 text-(--brand-success)" />
        <h2 className="text-primary text-3xl font-bold">{copy.paidTitle}</h2>
        <p className="text-muted-foreground text-lg">{copy.paidBody}</p>
        <dl className="grid gap-1 rounded-lg border bg-white p-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Order number</dt>
            <dd className="text-lg font-semibold">
              {order.data && <OrderIdReveal id={order.data.id} />}
            </dd>
          </div>
          {order.data && (
            <>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">{copy.amountPaid}</dt>
                <dd className="font-semibold">
                  {formatUsd(order.data.amountPaid)}
                </dd>
              </div>
              {order.data.balanceDue > 0 && (
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">{copy.balanceDue}</dt>
                  <dd className="font-semibold">
                    {formatUsd(order.data.balanceDue)}
                  </dd>
                </div>
              )}
              <div className="flex justify-between border-t pt-1">
                <dt className="text-muted-foreground">Order total</dt>
                <dd className="font-semibold">{formatUsd(order.data.total)}</dd>
              </div>
            </>
          )}
        </dl>
        <p className="text-sm">
          Questions?{" "}
          <a href={siteContent.phoneHref} className="font-semibold underline">
            Call {siteContent.phoneDisplay}
          </a>
        </p>
      </div>
      <VideoPanel
        src={video.src}
        poster={video.poster}
        label={video.label}
        className="lg:aspect-video"
      />
    </div>
  );
}

function Message({
  icon,
  title,
  body,
  action,
  live,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
  action?: React.ReactNode;
  live?: boolean;
}) {
  return (
    <div
      className="container mx-auto flex max-w-xl flex-col items-center gap-4 py-20 text-center"
      role={live ? "status" : undefined}
    >
      {icon}
      <h2 className="text-primary text-2xl font-bold">{title}</h2>
      <p className="text-muted-foreground">{body}</p>
      {action}
      <a href={siteContent.phoneHref} className="text-sm underline">
        Call {siteContent.phoneDisplay}
      </a>
    </div>
  );
}
