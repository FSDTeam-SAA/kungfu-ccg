import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BookingFlow } from "@/features/booking";
import { isBookingMock } from "@/features/booking/api";
import { emptyShipment, todayIsoDate } from "@/features/booking/schemas";
import { useBookingStore } from "@/features/booking/store/booking.store";

// No env file and no backend, exactly like a fresh checkout: the flow must
// still work end to end on the built-in mock.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
Element.prototype.scrollIntoView ??= jest.fn();
jest.mock("@/features/booking/lib/confetti", () => ({
  fireConfetti: jest.fn(),
}));
jest.mock("sonner", () => ({
  toast: { success: jest.fn(), error: jest.fn(), warning: jest.fn() },
}));

const type = (label: RegExp | string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

const next = (name: RegExp | string = /^next$/i) =>
  fireEvent.click(screen.getByRole("button", { name }));

beforeEach(() => {
  sessionStorage.clear();
  useBookingStore.getState().reset();
});

test("with no backend configured, the mock is used automatically", () => {
  expect(process.env.NEXT_PUBLIC_API_URL).toBeUndefined();
  expect(isBookingMock).toBe(true);
});

test("a customer can go from the offer to the review & pay step in three steps", async () => {
  // The vehicle type is a Radix dropdown, which jsdom can't open, so the
  // vehicle & route are pre-saved; everything else is typed like a customer.
  useBookingStore.getState().saveShipment({
    ...emptyShipment,
    category: "vehicle",
    vehicleType: "sedan",
    vehicleYear: "2021",
    vehicleMake: "Toyota",
    vehicleModel: "Camry",
    trailerType: "open",
    condition: "running",
    pickupLocation: "1234 Market St, Miami, FL 33101",
    deliveryLocation: "500 Main St, Dallas, TX 75201",
    deliveryLocationType: "residential",
    availableDate: todayIsoDate(),
  });

  render(
    <QueryClientProvider client={new QueryClient()}>
      <BookingFlow />
    </QueryClientProvider>,
  );

  // Landing: the $100 reward. Claim it.
  const reward = await screen.findByRole("dialog", {
    name: /you just scored/i,
  });
  // The amount counts up from $0, so wait for the final value.
  await waitFor(() => expect(reward).toHaveTextContent(/\$100\s*OFF/));
  fireEvent.click(within(reward).getByRole("button", { name: /claim offer/i }));

  // Step 1: the price is already visible, with the discount applied.
  await screen.findByRole(
    "heading",
    { name: "Your vehicle" },
    { timeout: 4000 },
  );
  await waitFor(() =>
    expect(useBookingStore.getState().quote?.offer?.status).toBe("claimed"),
  );
  expect(await screen.findByText("Offer locked in")).toBeInTheDocument();
  expect(screen.getByText("Step 1 of 3: Vehicle & route")).toBeInTheDocument();
  next(/continue to schedule & contact/i);

  // Step 2: contact + schedule (pickup/delivery pre-filled).
  await screen.findByRole("heading", { name: "Your contact details" });
  type(/first name/i, "Emily");
  type(/last name/i, "Smith");
  type(/^email/i, "emily@example.com");
  type(/phone number/i, "(555) 555-1234");
  expect(screen.getByText("Pickup Information")).toBeInTheDocument();
  next(/continue to review & pay/i);

  // Step 3: read-only review with Edit links, then payment.
  expect(
    await screen.findByRole("heading", { name: "Review your order" }),
  ).toBeInTheDocument();
  expect(screen.getByText(/Emily Smith/)).toBeInTheDocument();
  expect(
    screen.getAllByRole("button", { name: /^edit/i }).length,
  ).toBeGreaterThan(0);
  expect(
    await screen.findByRole("heading", { name: "Complete Your Payment" }),
  ).toBeInTheDocument();
  expect(screen.getByText("Payment Breakdown")).toBeInTheDocument();
  // Default is a no-fee transfer (Zelle): no card authorization is shown.
  expect(screen.getByRole("button", { name: /place order/i })).toBeInTheDocument();
  expect(screen.queryByText("Card payment authorization")).toBeNull();

  // Choosing card adds the fee, the signed authorization and the Pay Now button.
  fireEvent.click(screen.getByRole("radio", { name: /credit card/i }));
  expect(await screen.findByText("Card payment authorization")).toBeInTheDocument();
  expect(screen.getByText("Card processing fee")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /pay now/i })).toBeInTheDocument();
}, 20_000);
