import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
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
jest.mock("@/features/booking/lib/confetti", () => ({
  fireConfetti: jest.fn(),
}));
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

const landing = () => screen.findByRole("dialog", { name: /you just scored/i });

test("first load shows the $100 reward and a ticking 47-minute counter", async () => {
  renderFlow();

  const section = await landing();
  expect(within(section).getByText(/limited-time reward/i)).toBeInTheDocument();

  // Counter starts at 47:00...
  const timers = screen.getAllByRole("timer", { hidden: true });
  expect(timers[0]).toHaveAccessibleName(/47 minutes 0 seconds/);

  // ...and ticks down.
  await act(async () => {
    jest.advanceTimersByTime(5_000);
  });
  expect(
    screen.getAllByRole("timer", { hidden: true })[0],
  ).toHaveAccessibleName(/46 minutes 55 seconds/);

  // The amount counts up from $0 on the (fake) clock; by now it has finished.
  expect(section).toHaveTextContent(/\$100\s*OFF/);
});

test("claiming on first load opens the form and the offer keeps counting", async () => {
  renderFlow();

  const section = await landing();
  fireEvent.click(
    within(section).getByRole("button", { name: /claim offer/i }),
  );

  // The modal stays up briefly so the confetti plays, then closes.
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull(), {
    timeout: 4000,
  });
  expect(await screen.findByText("$100 discount claimed!")).toBeInTheDocument();
  expect(screen.getAllByRole("timer").length).toBeGreaterThan(0);
  expect(useBookingStore.getState().offer?.status).toBe("claimed");
});

test("when the 47 minutes run out, the offer shows as expired", async () => {
  renderFlow();
  await landing();

  await act(async () => {
    jest.advanceTimersByTime(47 * 60_000 + 1_000);
  });

  expect(
    await screen.findByText(/limited offer has expired/i),
  ).toBeInTheDocument();
  expect(useBookingStore.getState().offer?.status).toBe("expired");
});
