"use client";

import { useEffect, useState } from "react";
import { useBookingStore } from "../store/booking.store";

/**
 * Rehydrates the persisted booking store after mount and reports when it's
 * done. Rendering the flow only after this avoids a server/client mismatch.
 */
export function useBookingHydration(): boolean {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const unsubscribe = useBookingStore.persist.onFinishHydration(() =>
      setHydrated(true),
    );
    void useBookingStore.persist.rehydrate();
    return unsubscribe;
  }, []);

  return hydrated;
}
