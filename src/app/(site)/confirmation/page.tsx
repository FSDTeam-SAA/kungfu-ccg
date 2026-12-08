import { Suspense } from "react";
import type { Metadata } from "next";
import { BookingHero, ConfirmationView } from "@/features/booking";

export const metadata: Metadata = {
  title: "Order Confirmation | Car Carrier Group",
  robots: { index: false },
};

export default function ConfirmationPage() {
  return (
    <>
      <BookingHero />
      {/* useSearchParams needs a Suspense boundary */}
      <Suspense>
        <ConfirmationView />
      </Suspense>
    </>
  );
}
