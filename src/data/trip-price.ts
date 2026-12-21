import type { Offer } from '@/content';
import { PHOTOS, type PhotoKey } from '@/data/photos';

const fmt = new Intl.NumberFormat('fr-DZ');
const SIGN = { EUR: '€', USD: '$', DZD: 'DA' } as const;

/** An amount in the trip's currency, such as "600 €". */
export function money(amount: number, currency: Offer['currency'] = 'DZD') {
  return `${fmt.format(amount)} ${SIGN[currency ?? 'DZD']}`;
}

/** Lowest price per person: from the dinar price, else from the price tiers. Null: on request. */
export function fromPrice(o: Offer): string | null {
  if (o.priceOnRequest) return null;
  if (o.priceDzd) return money(o.priceDzd, 'DZD');
  const tiers = o.priceTiers?.filter((p) => p.perPerson > 0) ?? [];
  if (!tiers.length) return null;
  return money(Math.min(...tiers.map((p) => p.perPerson)), o.currency ?? 'EUR');
}

/** The trip's cover: a photo bundled in the app, an https address, or none. */
export function coverOf(o: Offer): number | { uri: string } | null {
  if (!o.cover) return null;
  if (/^https:\/\//.test(o.cover)) return { uri: o.cover };
  return PHOTOS[o.cover as PhotoKey]?.src ?? null;
}
