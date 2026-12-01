import type { Metadata } from "next";
import { GoogleTagManager } from "@next/third-parties/google";
import { AnnouncementBar } from "@/components/website/AnnouncementBar";
import { CommerceProviders } from "@/components/website/CommerceProviders";
import { Footer } from "@/components/website/Footer";
import { HeaderScrollBoundary } from "@/components/website/HeaderScrollBoundary";
import { SiteHeader } from "@/components/website/SiteHeader";
import { SalePopup } from "@/components/website/SalePopup";
import { WhatsAppButton } from "@/components/website/WhatsAppButton";
import { getActiveSale, PROMO } from "@/lib/website/promo";
import {
  JsonLd,
  organizationJsonLd,
  webSiteJsonLd,
} from "@/lib/website/json-ld";
import { GTM_ID } from "@/lib/website/constants";

/*
 * The live site sits behind Hostinger's CDN, which honours s-maxage.
 * Fully static pages get s-maxage=31536000 (a year), and revalidatePath()
 * only clears Next's own cache — never the CDN — so a product saved in the
 * admin stayed invisible to shoppers. A 60-second window keeps pages
 * CDN-cached but lets new products and price changes appear within a
 * minute. Applies to every storefront page below this layout.
 */
export const revalidate = 60;

export const metadata: Metadata = {
  title: {
    default: "Kudmayi — Crafted for the Occasion",
    template: "%s · Kudmayi",
  },
  description:
    "Kudmayi is a Pakistani menswear and weddingwear house — sherwanis, prince coats, bandhgalas, waistcoats, kurtas, and bespoke tailoring, crafted for the occasion.",
  openGraph: {
    title: "Kudmayi — Crafted for the Occasion",
    description:
      "Pakistani menswear and weddingwear — sherwanis, prince coats, waistcoats, kurtas, and bespoke tailoring.",
    type: "website",
  },
  robots: { index: true, follow: true },
};

export default async function WebsiteLayout({
  children,
}: LayoutProps<"/">) {
  const sale = await getActiveSale();
  return (
    <CommerceProviders>
      <GoogleTagManager gtmId={GTM_ID} />
      <JsonLd data={organizationJsonLd()} />
      <JsonLd data={webSiteJsonLd()} />

      <HeaderScrollBoundary announcementBar={<AnnouncementBar />}>
        <SiteHeader />
      </HeaderScrollBoundary>

      <main className="flex-1">{children}</main>

      <Footer />
      <WhatsAppButton />
      {sale && (
        <SalePopup
          name={PROMO.name}
          headline={sale.headline}
          subline={sale.flat ? "On every piece in the shop" : "On selected wedding pieces"}
          endsLabel={PROMO.endsLabel}
          shopHref={sale.shopHref}
          whatsAppMessage={PROMO.whatsAppMessage}
        />
      )}
    </CommerceProviders>
  );
}
