/** @jest-environment node */
import { isSafePaymentUrl, toShipmentPayload } from "@/features/booking/payload";
import { emptyShipment } from "@/features/booking/schemas";

const origin = "https://www.example.com";

describe("isSafePaymentUrl", () => {
  test.each([
    "/confirmation?orderId=abc",
    "https://payments.example.com/pay/123",
  ])("allows %s", (url) => {
    expect(isSafePaymentUrl(url, origin)).toBe(true);
  });

  test.each([
    "javascript:alert(1)",
    "data:text/html,hi",
    "http://payments.example.com/pay",
    "//evil.example.com/pay",
    "https://user:pass@evil.example.com/",
  ])("rejects %s", (url) => {
    expect(isSafePaymentUrl(url, origin)).toBe(false);
  });

  test("enforces the host allowlist when one is configured", () => {
    const hosts = ["payments.example.com"];
    expect(
      isSafePaymentUrl("https://payments.example.com/pay", origin, hosts),
    ).toBe(true);
    expect(isSafePaymentUrl("https://evil.example.com/pay", origin, hosts)).toBe(
      false,
    );
    expect(isSafePaymentUrl("/confirmation", origin, hosts)).toBe(true);
  });
});

describe("toShipmentPayload", () => {
  const route = {
    pickupLocation: "Miami, FL",
    deliveryLocation: "Dallas, TX",
    availableDate: "2030-01-01",
  };

  test("builds a vehicle payload with numbers and an uppercased VIN", () => {
    const payload = toShipmentPayload({
      ...emptyShipment,
      ...route,
      category: "vehicle",
      vehicleType: "suv",
      vehicleYear: "2021",
      vehicleMake: "Toyota",
      vehicleModel: "Camry",
      vin: "1hgcm82633a004352",
      trailerType: "enclosed",
      condition: "non_running",
    });
    expect(payload).toEqual({
      category: "vehicle",
      route,
      vehicle: {
        type: "suv",
        year: 2021,
        make: "Toyota",
        model: "Camry",
        vin: "1HGCM82633A004352",
        trailerType: "enclosed",
        condition: "non_running",
      },
    });
  });

  test("drops other categories' fields and converts yes/no to booleans", () => {
    const payload = toShipmentPayload({
      ...emptyShipment,
      ...route,
      category: "heavy_equipment",
      vehicleMake: "should not be sent",
      equipmentQuantity: "single",
      equipmentType: "Skid steer",
      equipmentMakeModel: "Bobcat S650",
      equipmentWeightLbs: "8000",
      equipmentOperable: "yes",
      loadingAssistPickup: "no",
      unloadingAssistDelivery: "yes",
    });
    expect(payload).toEqual({
      category: "heavy_equipment",
      route,
      equipment: {
        quantity: "single",
        type: "Skid steer",
        makeModel: "Bobcat S650",
        dimensions: undefined,
        weightLbs: 8000,
        operable: true,
        loadingAssistPickup: false,
        unloadingAssistDelivery: true,
        specialInstructions: undefined,
      },
    });
  });
});
