/** @jest-environment node */
import { api } from "@/lib/api";
import { httpBookingApi } from "@/features/booking/api/booking.api";

jest.mock("@/lib/api", () => ({ api: { get: jest.fn(), post: jest.fn() } }));

const quote = {
  id: "q1",
  category: "vehicle",
  currency: "USD",
  price: 1000,
  total: 1000,
  offer: { id: "offer_1", amount: 100, expiresAt: "2030-01-01T12:47:00Z", status: "available" },
};

test("createQuote returns a validated quote", async () => {
  jest.mocked(api.post).mockResolvedValue({ data: quote });
  await expect(
    httpBookingApi.createQuote({} as never),
  ).resolves.toEqual(quote);
  expect(api.post).toHaveBeenCalledWith("/quotes", {});
});

test("rejects malformed quote responses at the API boundary", async () => {
  jest.mocked(api.post).mockResolvedValue({ data: { ...quote, price: "1000" } });
  await expect(httpBookingApi.createQuote({} as never)).rejects.toThrow();
});

test("encodes ids in URL paths", async () => {
  jest.mocked(api.get).mockResolvedValue({
    data: {
      id: "a/b",
      status: "paid",
      plan: "installments",
      total: 900,
      amountPaid: 270,
      balanceDue: 630,
      currency: "USD",
    },
  });
  await httpBookingApi.getOrder("a/b");
  expect(api.get).toHaveBeenCalledWith("/orders/a%2Fb");
});
