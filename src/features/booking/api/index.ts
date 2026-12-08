import type { BookingApi } from "../types";
import { httpBookingApi } from "./booking.api";
import { mockBookingApi } from "./booking.mock";

/**
 * Use the built-in mock backend when:
 *  - NEXT_PUBLIC_BOOKING_MOCK=true, or
 *  - no backend is configured (NEXT_PUBLIC_API_URL unset) and the flag isn't
 *    explicitly "false", so the full ordering flow works out of the box.
 * Set NEXT_PUBLIC_API_URL (and NEXT_PUBLIC_BOOKING_MOCK=false) to use the
 * real backend.
 */
const flag = process.env.NEXT_PUBLIC_BOOKING_MOCK;
export const isBookingMock =
  flag === "true" || (flag !== "false" && !process.env.NEXT_PUBLIC_API_URL);

export const bookingApi: BookingApi = isBookingMock
  ? mockBookingApi
  : httpBookingApi;
