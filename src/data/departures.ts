import type { Lang } from '@/i18n';

/** A dated run of an agency's trip, published from the agency's dashboard (departures/{id}). */
export type Departure = {
  id: string;
  agencyId: string;
  offerId: string;
  /** yyyy-mm-dd */
  start: string;
  end: string;
  seats: number;
  seatsTaken: number;
  status: 'open' | 'full' | 'cancelled' | 'done';
};

const LOCALE: Record<Lang, string> = { ar: 'ar-DZ-u-nu-latn', fr: 'fr-FR', en: 'en-GB' };

/** "12 – 18 March 2027", in the app's language. */
export function departureDates(d: Pick<Departure, 'start' | 'end'>, lang: Lang) {
  const f = (s: string, opts: Intl.DateTimeFormatOptions) => new Date(`${s}T12:00:00`).toLocaleDateString(LOCALE[lang], opts);
  if (!d.end || d.end === d.start) return f(d.start, { day: 'numeric', month: 'long', year: 'numeric' });
  return `${f(d.start, { day: 'numeric', month: 'long' })} – ${f(d.end, { day: 'numeric', month: 'long', year: 'numeric' })}`;
}

export const seatsLeft = (d: Departure) => (d.status === 'full' ? 0 : Math.max(0, d.seats - d.seatsTaken));

/** Today as yyyy-mm-dd in the phone's time zone. */
export function today() {
  const n = new Date();
  return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`;
}
