import { siteContent } from "@/components/layout/site-content";
import { bookingContent } from "../content";

export function BookingHero() {
  const { hero } = bookingContent;
  return (
    <section className="bg-(--brand-hero) text-white">
      <div className="container mx-auto py-12 sm:py-16">
        <h1 className="text-3xl font-bold sm:text-4xl lg:text-5xl">
          {hero.title}
        </h1>
        <p className="mt-3 text-lg text-white/90 sm:text-xl">{hero.subtitle}</p>
        <p className="mt-8 text-white/90">
          {hero.phoneLead}{" "}
          <a href={siteContent.phoneHref} className="underline">
            {siteContent.phoneDisplay}
          </a>
        </p>
      </div>
    </section>
  );
}
