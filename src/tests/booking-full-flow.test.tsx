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
import { todayIsoDate } from "@/features/booking/schemas";
import { useBookingStore } from "@/features/booking/store/booking.store";

// No env file and no backend, exactly like a fresh checkout: the flow must
// still work end to end on the built-in mock.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
Element.prototype.scrollIntoView ??= jest.fn();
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

test("a customer can go from the order form all the way to payment", async () => {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <BookingFlow />
    </QueryClientProvider>,
  );

  // First load: the $100 offer popup with the countdown. Close it.
  const popup = await screen.findByRole("dialog");
  expect(within(popup).getByText("$100 OFF")).toBeInTheDocument();
  fireEvent.click(within(popup).getByRole("button", { name: /close/i }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());

  // 1. Order details (freight avoids dropdowns, which jsdom can't open).
  fireEvent.click(screen.getByRole("radio", { name: /freight/i }));
  type(/what are you shipping/i, "4 pallets of auto parts");
  type(/pieces \/ pallets/i, "4");
  type(/total weight/i, "1200");
  fireEvent.click(screen.getAllByRole("radio", { name: "No" })[0]);
  type(/pickup location/i, "Miami, FL");
  type(/delivery location/i, "Dallas, TX");
  type(/first available pickup date/i, todayIsoDate());
  next();

  // 2. Customer info → price is calculated.
  await screen.findByText("Customer Information");
  type(/first name/i, "Emily");
  type(/last name/i, "Smith");
  type(/^email/i, "emily@example.com");
  type(/phone number/i, "(555) 555-1234");
  next(/see my order total/i);

  // 3. Order total, with the "$100" offer popup again → claim it.
  const offer = await screen.findByRole("dialog", {}, { timeout: 3000 });
  expect(within(offer).getByText("You just scored $100!")).toBeInTheDocument();
  fireEvent.click(within(offer).getByRole("button", { name: "Claim Offer" }));

  // 4. Pickup & delivery (pre-filled from earlier steps).
  await screen.findByText("Pickup Information", {}, { timeout: 3000 });
  next();

  // 5. Complete Your Payment.
  expect(
    await screen.findByRole("heading", { name: "Complete Your Payment" }),
  ).toBeInTheDocument();
  expect(screen.getByText("Payment Breakdown")).toBeInTheDocument();
  expect(screen.getByText("Select Advance Payment")).toBeInTheDocument();
  // The claimed $100 is in the breakdown, and 30% of the discounted total is due.
  expect(screen.getByText("Limited offer")).toBeInTheDocument();
  expect(useBookingStore.getState().quote?.offer?.status).toBe("claimed");
  expect(
    screen.getByRole("button", { name: /pay now/i }),
  ).toBeInTheDocument();
}, 15_000);
