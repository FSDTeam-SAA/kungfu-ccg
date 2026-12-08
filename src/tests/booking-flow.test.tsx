import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BookingFlow } from "@/features/booking";
import { useBookingStore } from "@/features/booking/store/booking.store";

// jsdom lacks ResizeObserver, which Radix radio groups use.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

// Run the flow against the mock backend.
jest.mock("@/features/booking/api", () => {
  const { mockBookingApi } = jest.requireActual(
    "@/features/booking/api/booking.mock",
  );
  return { bookingApi: mockBookingApi, isBookingMock: true };
});
jest.mock("sonner", () => ({
  toast: { success: jest.fn(), error: jest.fn(), warning: jest.fn() },
}));

function renderFlow() {
  const client = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <BookingFlow />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  sessionStorage.clear();
  useBookingStore.getState().reset();
  jest.useFakeTimers({ advanceTimers: true });
  jest.setSystemTime(new Date("2030-01-01T12:00:00Z"));
});
afterEach(() => jest.useRealTimers());

test("first load shows the $100 offer popup and a ticking 47-minute counter", async () => {
  renderFlow();

  const dialog = await screen.findByRole("dialog");
  expect(within(dialog).getByText(/limited offer/i)).toBeInTheDocument();
  expect(within(dialog).getByText("You just scored $100!")).toBeInTheDocument();
  expect(within(dialog).getByText("$100 OFF")).toBeInTheDocument();

  // Counter starts at 47:00 (both in the popup and the offer bar)...
  const timers = screen.getAllByRole("timer", { hidden: true });
  expect(timers.length).toBeGreaterThanOrEqual(2);
  expect(timers[0]).toHaveAccessibleName(/47 minutes 0 seconds/);

  // ...and ticks down.
  await act(async () => {
    jest.advanceTimersByTime(5_000);
  });
  expect(screen.getAllByRole("timer", { hidden: true })[0]).toHaveAccessibleName(
    /46 minutes 55 seconds/,
  );
});

test("claiming on first load closes the popup and the bar keeps counting", async () => {
  renderFlow();

  const dialog = await screen.findByRole("dialog");
  fireEvent.click(within(dialog).getByRole("button", { name: "Claim Offer" }));

  expect(await screen.findByText("$100 discount claimed!")).toBeInTheDocument();
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(screen.getByRole("timer")).toHaveAccessibleName(/minutes/);
  expect(useBookingStore.getState().offer?.status).toBe("claimed");
});

test("when the 47 minutes run out, the offer shows as expired", async () => {
  renderFlow();
  await screen.findByRole("dialog");

  await act(async () => {
    jest.advanceTimersByTime(47 * 60_000 + 1_000);
  });

  expect(await screen.findByText(/limited offer has expired/i)).toBeInTheDocument();
  expect(useBookingStore.getState().offer?.status).toBe("expired");
});
