import { listAllProducts } from "@/lib/website/products";

/**
 * The current sale, in one place. The strip at the top of every page and the
 * sale pop-up both read from here. To end the sale early set `enabled` to
 * false; after `endsOn` both switch off by themselves.
 *
 * Sale prices are NOT set here: they are entered per piece in the admin
 * (Products → edit → Sale price). The "Up to X% off" figure is worked out
 * from those prices, and nothing shows until at least one piece has one, so
 * the site can never advertise a sale that isn't in the shop.
 */
export const PROMO = {
  enabled: true,
  /** Pakistan dates, inclusive, YYYY-MM-DD. */
  startsOn: "2026-12-01",
  endsOn: "2026-12-31",
  name: "The Shadi Season Sale",
  endsLabel: "Until 31 December",
  /** Prefilled WhatsApp message from the pop-up. */
  whatsAppMessage:
    "Hi Kudmayi, I saw the Shadi Season Sale. My wedding date is: ",
} as const;

export type SaleSummary = {
  /** Largest real saving across all sale pieces, rounded down. */
  upToPercent: number;
  /** True when every piece in the shop is on sale at the same percentage. */
  flat: boolean;
  /** "Flat 15% off" or "Up to 25% off". */
  headline: string;
  /** Category with the most sale pieces: where "Shop the sale" goes. */
  shopHref: string;
};

function todayInPakistan(): string {
  // en-CA formats as YYYY-MM-DD.
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Karachi" });
}

/**
 * Null when the sale is off, out of its dates, or no piece has a sale price.
 */
export async function getActiveSale(): Promise<SaleSummary | null> {
  if (!PROMO.enabled) return null;
  const today = todayInPakistan();
  if (today < PROMO.startsOn || today > PROMO.endsOn) return null;

  const all = await listAllProducts();
  const onSale = all.filter(
    (p) => p.salePriceRupees !== null && p.salePriceRupees < p.priceRupees,
  );
  if (onSale.length === 0) return null;

  const percents = onSale.map((p) =>
    Math.floor(((p.priceRupees - p.salePriceRupees!) / p.priceRupees) * 100),
  );
  const upToPercent = Math.max(...percents);
  if (upToPercent < 1) return null;
  const flat = onSale.length === all.length && Math.min(...percents) === upToPercent;
  const headline = flat ? `Flat ${upToPercent}% off` : `Up to ${upToPercent}% off`;

  const counts = new Map<string, number>();
  for (const p of onSale) counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
  const topCategory = [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0];

  return {
    upToPercent,
    flat,
    headline,
    shopHref: flat ? "/shop/sherwanis" : `/shop/${topCategory}`,
  };
}
