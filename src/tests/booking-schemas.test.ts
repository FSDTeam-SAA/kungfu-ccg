/** @jest-environment node */
import {
  contactSchema,
  detailsSchema,
  emptyShipment,
  paymentSchema,
  shipmentSchema,
  todayIsoDate,
  type ShipmentFormValues,
} from "@/features/booking/schemas";

const route = {
  pickupLocation: "1234 Biscayne Blvd, Miami, FL 33132",
  deliveryLocation: "500 Main St, Dallas, TX 75201",
  availableDate: todayIsoDate(),
};

const vehicle: ShipmentFormValues = {
  ...emptyShipment,
  ...route,
  category: "vehicle",
  vehicleType: "sedan",
  vehicleYear: "2021",
  vehicleMake: "Toyota",
  vehicleModel: "Camry",
  trailerType: "open",
  condition: "running",
};

const issuePaths = (result: { success: boolean; error?: { issues: { path: PropertyKey[] }[] } }) =>
  result.error?.issues.map((i) => i.path.join(".")) ?? [];

describe("shipmentSchema", () => {
  test("accepts a complete vehicle shipment", () => {
    expect(shipmentSchema.safeParse(vehicle).success).toBe(true);
  });

  test("requires vehicle fields only for vehicles", () => {
    const result = shipmentSchema.safeParse({ ...emptyShipment, ...route });
    expect(issuePaths(result)).toEqual(
      expect.arrayContaining([
        "vehicleType",
        "vehicleYear",
        "vehicleMake",
        "vehicleModel",
        "trailerType",
        "condition",
      ]),
    );
    expect(issuePaths(result)).not.toContain("freightDescription");
  });

  test("rejects an invalid VIN but allows an empty one", () => {
    expect(shipmentSchema.safeParse({ ...vehicle, vin: "" }).success).toBe(true);
    expect(issuePaths(shipmentSchema.safeParse({ ...vehicle, vin: "123" }))).toContain("vin");
    // I, O and Q are never used in VINs
    expect(
      issuePaths(shipmentSchema.safeParse({ ...vehicle, vin: "1HGCM82633A00435O" })),
    ).toContain("vin");
  });

  test("rejects pickup dates in the past", () => {
    const result = shipmentSchema.safeParse({ ...vehicle, availableDate: "2000-01-01" });
    expect(issuePaths(result)).toContain("availableDate");
  });

  test("validates freight-specific fields", () => {
    const freight = {
      ...emptyShipment,
      ...route,
      category: "freight" as const,
      freightDescription: "Pallets",
      freightPieces: "0",
      freightWeightLbs: "1200",
      liftgate: "no" as const,
    };
    expect(issuePaths(shipmentSchema.safeParse(freight))).toEqual(["freightPieces"]);
    expect(shipmentSchema.safeParse({ ...freight, freightPieces: "4" }).success).toBe(true);
  });

  test("validates heavy-equipment-specific fields", () => {
    const result = shipmentSchema.safeParse({
      ...emptyShipment,
      ...route,
      category: "heavy_equipment",
    });
    expect(issuePaths(result)).toEqual(
      expect.arrayContaining([
        "equipmentQuantity",
        "equipmentType",
        "equipmentMakeModel",
        "equipmentWeightLbs",
        "equipmentOperable",
        "loadingAssistPickup",
        "unloadingAssistDelivery",
      ]),
    );
  });
});

describe("contactSchema", () => {
  const contact = {
    firstName: "Emily",
    lastName: "Smith",
    email: "emily@example.com",
    phone: "(555) 555-1234",
    smsConsent: false,
  };

  test("accepts formatted US phone numbers", () => {
    expect(contactSchema.safeParse(contact).success).toBe(true);
    expect(contactSchema.safeParse({ ...contact, phone: "+1 555 555 1234" }).success).toBe(true);
  });

  test("rejects bad email and phone", () => {
    const result = contactSchema.safeParse({ ...contact, email: "nope", phone: "123" });
    expect(issuePaths(result)).toEqual(expect.arrayContaining(["email", "phone"]));
  });
});

describe("detailsSchema", () => {
  const location = {
    locationType: "residential" as const,
    address: "1234 Market St, San Francisco, CA 94103",
    contactName: "Jenny",
    contactPhone: "5555551234",
    secondaryName: "",
    secondaryPhone: "",
  };

  test("optional secondary phone must be valid when given", () => {
    const ok = { pickup: { ...location, timeAvailable: "", pickupWindow: "" }, delivery: location };
    expect(detailsSchema.safeParse(ok).success).toBe(true);
    const bad = { ...ok, delivery: { ...location, secondaryPhone: "12" } };
    expect(issuePaths(detailsSchema.safeParse(bad))).toEqual(["delivery.secondaryPhone"]);
  });
});

describe("US-only addresses and multiple vehicles", () => {
  test("requires a full US street address", () => {
    const bad = shipmentSchema.safeParse({ ...vehicle, pickupLocation: "Miami, FL" });
    expect(issuePaths(bad)).toContain("pickupLocation");
  });

  test("Canadian addresses are rejected with the call-us message", () => {
    for (const address of [
      "100 King St W, Toronto, ON M5X 1A9",
      "1 Rue Notre-Dame, Montreal, QC",
      "55 Yonge St, Toronto, Canada",
    ]) {
      const result = shipmentSchema.safeParse({ ...vehicle, deliveryLocation: address });
      expect(issuePaths(result)).toContain("deliveryLocation");
      expect(JSON.stringify(result.error?.issues)).toMatch(/US locations/);
    }
  });

  test("extra vehicles are validated; VIN stays optional", () => {
    const extra = {
      vehicleType: "suv" as const,
      year: "2019",
      make: "Honda",
      model: "CR-V",
      color: "",
      vin: "",
    };
    expect(
      shipmentSchema.safeParse({ ...vehicle, additionalVehicles: [extra] }).success,
    ).toBe(true);
    const result = shipmentSchema.safeParse({
      ...vehicle,
      additionalVehicles: [{ ...extra, year: "19", make: "" }],
    });
    expect(issuePaths(result)).toEqual(
      expect.arrayContaining(["additionalVehicles.0.year", "additionalVehicles.0.make"]),
    );
  });
});

describe("paymentSchema", () => {
  const payment = {
    billingAddress: "1 Main St",
    city: "Austin",
    state: "TX" as const,
    zip: "73301",
    plan: "installments" as const,
    advancePercent: "30",
    method: "zelle" as const,
    authSignature: "",
    authAccepted: false,
    acceptTerms: true,
  };

  test("requires accepting the terms", () => {
    expect(paymentSchema.safeParse(payment).success).toBe(true);
    expect(issuePaths(paymentSchema.safeParse({ ...payment, acceptTerms: false }))).toEqual([
      "acceptTerms",
    ]);
  });

  test("validates ZIP format", () => {
    expect(paymentSchema.safeParse({ ...payment, zip: "73301-1234" }).success).toBe(true);
    expect(issuePaths(paymentSchema.safeParse({ ...payment, zip: "ABCDE" }))).toEqual(["zip"]);
  });

  test("a card payment needs the signed authorization; transfers do not", () => {
    const card = { ...payment, method: "card" as const };
    expect(issuePaths(paymentSchema.safeParse(card))).toEqual(
      expect.arrayContaining(["authSignature", "authAccepted"]),
    );
    expect(
      paymentSchema.safeParse({
        ...card,
        authSignature: "Emily Smith",
        authAccepted: true,
      }).success,
    ).toBe(true);
    for (const method of ["zelle", "venmo", "cashapp"] as const) {
      expect(paymentSchema.safeParse({ ...payment, method }).success).toBe(true);
    }
  });

  test("enforces the minimum advance only for installments", () => {
    expect(issuePaths(paymentSchema.safeParse({ ...payment, advancePercent: "10" }))).toEqual([
      "advancePercent",
    ]);
    expect(issuePaths(paymentSchema.safeParse({ ...payment, advancePercent: "101" }))).toEqual([
      "advancePercent",
    ]);
    expect(
      paymentSchema.safeParse({ ...payment, plan: "full", advancePercent: "10" }).success,
    ).toBe(true);
  });
});
