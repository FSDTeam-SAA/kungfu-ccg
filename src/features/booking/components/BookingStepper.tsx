import { Check } from "lucide-react";
import { BOOKING_STEPS } from "../constants";
import { cn } from "@/lib/utils";

export function BookingStepper({ current }: { current: number }) {
  return (
    <nav aria-label="Booking progress">
      <p
        className="text-muted-foreground mb-2 text-sm sm:hidden"
        aria-live="polite"
      >
        Step {current + 1} of {BOOKING_STEPS.length}:{" "}
        {BOOKING_STEPS[current]?.label}
      </p>
      <ol className="flex items-center">
        {BOOKING_STEPS.map((step, i) => {
          const done = i < current;
          const active = i === current;
          return (
            <li
              key={step.id}
              className={cn("flex items-center", i > 0 && "flex-1")}
              aria-current={active ? "step" : undefined}
            >
              {i > 0 && (
                <span
                  aria-hidden="true"
                  className="bg-muted relative mx-2 h-1 flex-1 overflow-hidden rounded-full"
                >
                  <span
                    className={cn(
                      "bg-primary absolute inset-0 origin-left transition-transform duration-500 ease-out motion-reduce:transition-none",
                      i <= current ? "scale-x-100" : "scale-x-0",
                    )}
                  />
                </span>
              )}
              <span className="flex flex-col items-center gap-1">
                <span
                  className={cn(
                    "flex size-10 items-center justify-center rounded-full text-sm font-semibold italic sm:size-12 sm:text-base",
                    done || active
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground",
                  )}
                >
                  {done ? (
                    <Check className="size-5" aria-hidden="true" />
                  ) : (
                    String(i + 1).padStart(2, "0")
                  )}
                </span>
                <span
                  className={cn(
                    "hidden text-xs sm:block",
                    active
                      ? "text-primary font-semibold"
                      : "text-muted-foreground",
                  )}
                >
                  {step.label}
                  {done && <span className="sr-only"> (completed)</span>}
                </span>
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
