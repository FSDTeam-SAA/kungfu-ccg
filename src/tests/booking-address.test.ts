/** @jest-environment node */
import { checkUsAddress } from "@/features/booking/address";

describe("checkUsAddress", () => {
  test("accepts street, city, state and ZIP", () => {
    expect(checkUsAddress("1234 Market St, San Francisco, CA 94103")).toEqual({
      ok: true,
      street: "1234 Market St",
      city: "San Francisco",
      state: "CA",
      zip: "94103",
    });
    // "Apt" lines and ZIP+4 and a separate ZIP part
    expect(
      checkUsAddress("9 Elm Ave, Apt 4, Austin, TX 73301-1234"),
    ).toMatchObject({
      ok: true,
      street: "9 Elm Ave, Apt 4",
    });
    expect(checkUsAddress("9 Elm Ave, Austin, TX, 73301")).toMatchObject({
      ok: true,
    });
  });

  test("California is not mistaken for Canada", () => {
    expect(checkUsAddress("1 Pine St, Oakland, CA 94607").ok).toBe(true);
  });

  test("flags incomplete addresses", () => {
    for (const bad of [
      "Miami, FL",
      "Miami",
      "Main St, Miami, FL 33101",
      "5 Main St, Miami",
    ]) {
      expect(checkUsAddress(bad)).toEqual({ ok: false, reason: "incomplete" });
    }
    expect(checkUsAddress("   ")).toEqual({ ok: false, reason: "empty" });
  });

  test("detects Canada by postal code, province or country", () => {
    for (const ca of [
      "100 King St W, Toronto, ON M5X 1A9",
      "2 Rue Sherbrooke, Montreal, QC",
      "55 Yonge St, Toronto, Canada",
    ]) {
      expect(checkUsAddress(ca)).toEqual({ ok: false, reason: "canada" });
    }
  });
});
