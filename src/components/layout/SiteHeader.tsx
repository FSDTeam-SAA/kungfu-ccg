import Link from "next/link";
import { Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AnnouncementTicker } from "./AnnouncementTicker";
import { siteContent } from "./site-content";

export function SiteHeader() {
  return (
    <header>
      <AnnouncementTicker />
      <div className="container mx-auto flex items-center justify-between gap-6 py-6">
        {/* PLACEHOLDER logo — swap for the Car Carrier Group logo asset */}
        <Link
          href="/"
          className="text-primary flex items-center gap-2 font-bold"
          aria-label={`${siteContent.companyName} home`}
        >
          <span className="border-primary flex size-12 items-center justify-center rounded-full border-2">
            <Truck className="size-6" />
          </span>
          <span className="hidden text-sm leading-tight uppercase sm:block">
            Car Carrier
            <br />
            Group
          </span>
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="text-primary flex gap-6 text-sm font-medium uppercase">
            {siteContent.nav.map((item) => (
              <li key={item.label}>
                <Link href={item.href} className="hover:underline">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <Button asChild className="min-w-28">
          <Link href={siteContent.signInHref}>Sign In</Link>
        </Button>
      </div>
    </header>
  );
}
