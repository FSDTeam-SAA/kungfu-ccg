import Link from "next/link";
import { FaFacebook } from "react-icons/fa";
import { Button } from "@/components/ui/button";
import { siteContent } from "./site-content";

export function SiteFooter() {
  return (
    <footer className="bg-muted mt-16">
      <div className="container mx-auto grid gap-8 py-12 text-center md:grid-cols-3 md:items-center md:text-left">
        {/* PLACEHOLDER: replace with the US DOT / FMCSA logo asset */}
        <div className="text-sm font-semibold leading-tight">
          U.S. Department of Transportation
          <br />
          Federal Motor Carrier Safety Administration
        </div>

        <div className="flex flex-col items-center gap-3">
          <p className="text-muted-foreground text-xs">
            ICC-MC #: {siteContent.iccMc}
          </p>
          <a
            href={siteContent.phoneHref}
            className="text-primary text-2xl font-semibold"
          >
            Call Today: {siteContent.phoneDisplay}
          </a>
          <Button asChild className="w-full max-w-xs">
            <Link href={siteContent.quoteHref}>Request A Quote Online</Link>
          </Button>
          <div className="flex gap-3 text-sm underline">
            <Link href={siteContent.privacyHref}>Privacy Policy</Link>
            <Link href={siteContent.termsHref}>Terms of Service</Link>
          </div>
        </div>

        <div className="text-muted-foreground flex flex-col items-center gap-3 text-sm md:items-end">
          <a href={siteContent.facebookHref} aria-label="Facebook">
            <FaFacebook className="size-6" />
          </a>
          <p>© by {siteContent.companyName}</p>
        </div>
      </div>
    </footer>
  );
}
