import type { L } from '@/i18n';

/** offers/{id}: a trip sold by an agency; the optional fields make up its own page. */
export type Offer = {
  id: string;
  agencyId: string;
  title: L;
  description: L;
  days: number;
  priceDzd: number | null;
  sites: string[];
  season: L;
  order: number;
  /* the full program, shown on the trip's own page (all optional) */
  /** photo: the key of a photo bundled in the app (such as "tadrart"), or an https address */
  cover?: string;
  /** places the trip passes, shown as tags */
  stops?: L[];
  /** one entry per day; `night` says where the night is spent */
  program?: TripDay[];
  includes?: L[];
  excludes?: L[];
  bring?: L[];
  /** price per person by group size, in `currency` (when priceDzd is not set) */
  priceTiers?: PriceTier[];
  /** the agency shows no price: visitors ask for one (no price is stored on the public trip) */
  priceOnRequest?: boolean;
  /** how the group travels: by 4x4, on foot with camels, or both */
  modes?: TripMode[];
  currency?: 'EUR' | 'USD' | 'DZD';
  dates?: L;
  payment?: L;
};

export type TripMode = 'car' | 'camel';
export const TRIP_MODES: TripMode[] = ['car', 'camel'];

export type TripDay = { title: L; text: L; night?: L };
export type PriceTier = { people: number; perPerson: number };
