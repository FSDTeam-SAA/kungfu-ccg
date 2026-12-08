import type { Metadata } from "next";
import { BookingFlow, BookingHero } from "@/features/booking";

export const metadata: Metadata = {
  title: "Book Your Shipment | Car Carrier Group",
  description:
    "Order vehicle, freight or heavy equipment shipping with Car Carrier Group.",
};

// The portal opens straight on the booking form: leads redirected from
// carcarriergroup.com land here at the subdomain root.
export default function HomePage() {
  return (
    <>
      <BookingHero />
      <BookingFlow />
    </>
  );
}
