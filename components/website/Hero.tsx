import Link from "next/link";
import { ResponsiveSlotImage } from "./ResponsiveSlotImage";
import type { HomepageImage } from "@/lib/website/homepage-content";
import { PROMO, type SaleSummary } from "@/lib/website/promo";

/**
 * Pure image opening frame — no copy, no scrim, no CTA.
 *
 * The homepage still needs exactly one <h1> for accessibility/SEO; it's
 * kept here as visually-hidden text rather than dropped, so screen
 * readers and search engines still get a real page title even though
 * sighted visitors see none. If a video replaces the still image later,
 * this is also where a `<video>` element would go — no video asset exists
 * yet, so this stays a photo for now.
 */
export function Hero({ image, sale = null }: { image: HomepageImage; sale?: SaleSummary | null }) {
  return (
    <section aria-label="Kudmayi" className="relative">
      <h1 className="sr-only">Kudmayi — Crafted for the Occasion</h1>

      {/*
       * The container's aspect ratio changes per breakpoint (taller on
       * phones, wide on desktop) so object-cover crops the same photo
       * differently instead of just shrinking one fixed frame.
       *
       * Every figure here is 15% taller than the frame that exactly fills
       * one screen (requested explicitly, in full knowledge of the
       * trade-off below) — from lg up that means 115svh: 15% of the hero
       * now sits past the fold on first paint rather than the whole frame
       * landing inside it. The header still draws over the top of it
       * rather than above it, so 115svh is 115% of the true viewport, not
       * of a viewport minus the header.
       */}
      <div className="relative aspect-[4/7.475] w-full sm:aspect-[16/14.95] lg:aspect-auto lg:h-[115svh]">
        <ResponsiveSlotImage
          image={image}
          sizes="100vw"
          priority
          /*
           * Cropped toward the top from lg up, where the frame is wider
           * than the photograph and object-cover has ~400px of height to
           * discard. Centred, it took 200px off the top and the fixed
           * header covered 130px more, cutting through the groom's turban.
           * Below lg the frame and the photo are nearly the same ratio, so
           * there is no vertical crop to steer.
           */
          className="absolute inset-0 h-full w-full object-cover lg:object-[50%_10%]"
        />

        {sale && (
          <>
            {/*
             * Sale overlay: live text in the site's own fonts on top of the
             * untouched photo, so it stays sharp and correctly placed at every
             * screen size. A very soft shade only where the text sits.
             */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-espresso/75 via-espresso/10 to-transparent sm:bg-gradient-to-r sm:from-espresso/65 sm:via-espresso/25 sm:via-40% sm:to-transparent sm:to-70%"
            />
            <div className="text-parchment absolute inset-x-6 bottom-10 sm:inset-x-auto sm:bottom-auto sm:left-[7%] sm:top-[56%] sm:max-w-[40rem] sm:-translate-y-1/2 lg:top-[60svh]">
              <p className="u-caps text-sand tracking-[0.3em]">{PROMO.name}</p>
              <p className="font-display mt-5 text-[3.25rem] leading-[0.95] tracking-[-0.01em] whitespace-nowrap sm:text-7xl lg:text-[5.75rem]">
                {sale.headline}
              </p>
              <p className="font-display mt-4 text-lg opacity-90 sm:text-2xl">
                Every piece. {PROMO.endsLabel}.
              </p>
              <div className="bg-brass mt-7 h-px w-12" aria-hidden="true" />
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href={sale.shopHref}
                  className="u-caps bg-parchment text-espresso px-7 py-4"
                >
                  Shop the sale
                </Link>
                <Link
                  href="/visit"
                  className="u-caps border-parchment/80 border px-7 py-4"
                >
                  Book a store visit
                </Link>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
