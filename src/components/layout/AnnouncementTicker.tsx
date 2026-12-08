import { Truck } from "lucide-react";
import { siteContent } from "./site-content";

export function AnnouncementTicker() {
  const items = Array.from({ length: 4 });
  return (
    <div
      className="bg-primary text-primary-foreground overflow-hidden py-2 text-xs font-semibold tracking-wide uppercase"
      role="note"
      aria-label={siteContent.tickerMessage}
    >
      <div className="flex w-max gap-10 whitespace-nowrap" aria-hidden="true">
        {items.map((_, i) => (
          <span key={i} className="flex items-center gap-10">
            {siteContent.tickerMessage}
            <Truck className="size-4" />
          </span>
        ))}
      </div>
    </div>
  );
}
