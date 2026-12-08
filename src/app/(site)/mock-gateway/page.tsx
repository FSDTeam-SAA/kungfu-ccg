import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isBookingMock, MockGatewayView } from "@/features/booking";

export const metadata: Metadata = {
  title: "Payment (mock) | Car Carrier Group",
  robots: { index: false },
};

// Only reachable when NEXT_PUBLIC_BOOKING_MOCK=true. With the real backend the
// customer goes to the QuickBooks hosted payment page instead.
export default function MockGatewayPage() {
  if (!isBookingMock) notFound();
  return (
    <Suspense>
      <MockGatewayView />
    </Suspense>
  );
}
