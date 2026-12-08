import { act, renderHook } from "@testing-library/react";
import { formatCountdown, useCountdown } from "@/features/booking/hooks/useCountdown";

describe("formatCountdown", () => {
  test("formats minutes and seconds with padding", () => {
    expect(formatCountdown(47 * 60 * 1000)).toMatchObject({
      minutes: "47",
      seconds: "00",
      expired: false,
    });
    expect(formatCountdown(65_000)).toMatchObject({ minutes: "01", seconds: "05" });
  });

  test("never goes negative", () => {
    expect(formatCountdown(-5000)).toMatchObject({
      remainingMs: 0,
      minutes: "00",
      seconds: "00",
      expired: true,
    });
  });
});

describe("useCountdown", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date("2030-01-01T12:00:00Z"));
  });
  afterEach(() => jest.useRealTimers());

  test("ticks down and calls onExpire exactly once", () => {
    const onExpire = jest.fn();
    const { result } = renderHook(() =>
      useCountdown("2030-01-01T12:00:03Z", onExpire),
    );
    expect(result.current).toMatchObject({ minutes: "00", seconds: "03" });

    act(() => jest.advanceTimersByTime(1000));
    expect(result.current.seconds).toBe("02");

    act(() => jest.advanceTimersByTime(5000));
    expect(result.current.expired).toBe(true);
    expect(onExpire).toHaveBeenCalledTimes(1);
  });

  test("is inert without an expiry", () => {
    const onExpire = jest.fn();
    const { result } = renderHook(() => useCountdown(null, onExpire));
    act(() => jest.advanceTimersByTime(5000));
    expect(result.current.expired).toBe(true);
    expect(onExpire).not.toHaveBeenCalled();
  });
});
