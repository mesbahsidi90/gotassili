import {
  collection,
  deleteDoc,
  doc,
  documentId,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import { useEffect, useState } from 'react';

import { SITES } from '@/data/sites';

import { db } from './firebase';
import type { L } from './l';

export type { L };
export const emptyL = (): L => ({ ar: '', fr: '', en: '' });

export type Hotspot = { yaw: number; pitch: number; title: L; text: L };

/** sites/{id}: text of one of the app's sites. The id matches the app (sefar, jabbaren…). */
export type SiteDoc = {
  name: L;
  place: L;
  tag: L;
  description: L;
  durationFromDjanet: L;
  difficulty: L;
  map: { x: number; y: number };
  hotspots: Hotspot[];
  /** name of the tour's first scene (the site's own photo) */
  sceneName?: L;
  /** the tour's other 360 photos; each one is the file panos/<id>.jpg, published with npm run panos:publish */
  scenes?: SceneDoc[];
  /** rock-art period(s), shown on the site's page */
  era?: L;
  /** arrows in the first scene; automatic (next / previous scene) when not set */
  links?: SceneLinkDoc[];
  /** commentary read aloud in the first scene; the description when not set */
  narration?: L;
  published: boolean;
  order: number;
  updatedAt?: Timestamp;
};

export type SceneLinkDoc = { yaw: number; pitch: number; to: string };
export type SceneDoc = { id: string; name: L; hotspots: Hotspot[]; links?: SceneLinkDoc[]; narration?: L };

/** agencies/{auto id} */
export type AgencyDoc = {
  name: string;
  city: string;
  phone: string;
  whatsapp: string;
  email: string;
  website: string;
  license: string;
  description: L;
  verified: boolean;
  active: boolean;
  /** Google e-mails of the agency's staff: they manage this agency in the dashboard */
  managers?: string[];
  /** writing-assistant requests allowed per month (admins set it; 100 when unset) */
  aiLimit?: number;
  updatedAt?: Timestamp;
};

/** requests/{auto id}: a booking request sent from the app to one agency. */
export type RequestStatus = 'new' | 'contacted' | 'done' | 'cancelled';
export type RequestDoc = {
  agencyId: string;
  offerId?: string;
  offerTitle?: string;
  /** the departure the visitor picked on the trip's page */
  departureId?: string;
  name: string;
  contact: string;
  people: number;
  date?: string;
  message?: string;
  lang?: 'ar' | 'fr' | 'en';
  /** the visitor's sign-in id, so the app shows them the status (absent on older requests) */
  uid?: string;
  status: RequestStatus;
  createdAt?: Timestamp;
};

export type TripDay = { title: L; text: L; night?: L };
export type PriceTier = { people: number; perPerson: number };

/** offers/{auto id}: a trip sold by an agency. */
export type OfferDoc = {
  agencyId: string;
  agencyName: string;
  title: L;
  description: L;
  days: number;
  priceDzd: number | null;
  sites: string[];
  season: L;
  active: boolean;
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
  modes?: ('car' | 'camel')[];
  currency?: 'EUR' | 'USD' | 'DZD';
  dates?: L;
  payment?: L;
  /** written by the agency itself: while hidden, it waits for an admin */
  byAgency?: boolean;
  updatedAt?: Timestamp;
};

/** stories/{id}: a round story at the top of the app's home screen, and its full-screen slides. */
export type StorySlideDoc = { photo: string; title: L; text: L; link?: { label: L; to: string }; credit?: string; video?: L };
export type StoryDoc = { label: L; cover: string; slides: StorySlideDoc[]; order: number; published: boolean };

/** essentials/{arrive|guide|visa|about}: the text of one "Essentials" page (its drawing stays in the app). */
export type EssentialLinkDoc = { label: L; to: string };
export type EssentialSectionDoc = { title: L; text?: L; points?: L[]; link?: EssentialLinkDoc };
export type EssentialDoc = { title: L; teaser: L; sections: EssentialSectionDoc[]; note?: L; published: boolean };

export type WithId<T> = T & { id: string };

/**
 * Live list of a collection. `only` keeps the documents whose field equals a value: an agency
 * account may only query what the rules let it read (its own offers, published sites…).
 */
export function useCollection<T>(name: string, only?: [field: string, value: string | boolean] | null) {
  const [rows, setRows] = useState<WithId<T>[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [field, value] = only ?? [];
  useEffect(() => {
    if (only === null) return;
    const ref = field !== undefined ? query(collection(db, name), where(field, '==', value)) : collection(db, name);
    return onSnapshot(
      ref,
      (snap) => setRows(snap.docs.map((d) => ({ id: d.id, ...(d.data() as T) }))),
      (e) => setError(e.message),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name, field, value, only === null]);
  return { rows, error };
}

/** The agency whose managers include this e-mail, if any (agency staff accounts). */
export async function findManagedAgency(email: string): Promise<WithId<AgencyDoc> | null> {
  const snap = await getDocs(query(collection(db, 'agencies'), where('managers', 'array-contains', email)));
  const d = snap.docs[0];
  return d ? { id: d.id, ...(d.data() as AgencyDoc) } : null;
}

/** Saves only some fields of a document (an agency editing its own profile). */
export function patch(name: string, id: string, data: object) {
  return setDoc(doc(db, name, id), { ...data, updatedAt: serverTimestamp() }, { merge: true });
}

/** Monthly counters of one agency: v_ views, c_ contacts, r_ requests, keyed by yyyy_mm. */
export async function loadAgencyStats(agencyId: string) {
  const snap = await getDoc(doc(db, 'agencyStats', agencyId));
  const data = (snap.data() ?? {}) as Record<string, unknown>;
  const months = new Map<string, { v: number; c: number; r: number }>();
  for (const [k, n] of Object.entries(data)) {
    const m = /^(v|c|r)_(\d{4})_(\d{2})$/.exec(k);
    if (!m || typeof n !== 'number') continue;
    const key = `${m[2]}-${m[3]}`;
    const row = months.get(key) ?? { v: 0, c: 0, r: 0 };
    row[m[1] as 'v' | 'c' | 'r'] = n;
    months.set(key, row);
  }
  return months;
}

export const setRequestStatus = (id: string, status: RequestStatus) => updateDoc(doc(db, 'requests', id), { status });

/** Saves a document; the rules require updatedAt to be the server time. */
export function save<T extends object>(name: string, id: string | null, data: T) {
  const ref = id ? doc(db, name, id) : doc(collection(db, name));
  return setDoc(ref, { ...data, updatedAt: serverTimestamp() }).then(() => ref.id);
}

export const remove = (name: string, id: string) => deleteDoc(doc(db, name, id));

/** First run: copies the content bundled in the app into Firestore (existing documents are kept). */
export async function importBundledSites(existing: string[]) {
  const batch = writeBatch(db);
  let n = 0;
  SITES.forEach((s, i) => {
    if (existing.includes(s.id)) return;
    const data: SiteDoc = {
      name: s.name,
      place: s.place,
      tag: s.tag,
      description: s.description,
      durationFromDjanet: s.durationFromDjanet,
      difficulty: s.difficulty,
      map: s.map,
      hotspots: s.hotspots,
      ...(s.sceneName ? { sceneName: s.sceneName } : {}),
      ...(s.scenes ? { scenes: s.scenes } : {}),
      ...(s.era ? { era: s.era } : {}),
      published: true,
      order: i + 1,
    };
    batch.set(doc(db, 'sites', s.id), { ...data, updatedAt: serverTimestamp() });
    n++;
  });
  if (n) await batch.commit();
  return n;
}

export const APP_SITE_IDS = SITES.map((s) => s.id);

// ---- usage counters (stats/{yyyy-mm-dd}, written by the app) ----

export type DayStats = { day: string; counts: Record<string, number> };

export const dayKey = (d: Date) => d.toISOString().slice(0, 10);

export async function loadStats(days: number): Promise<DayStats[]> {
  const from = new Date();
  from.setUTCDate(from.getUTCDate() - (days - 1));
  const snap = await getDocs(
    query(collection(db, 'stats'), where(documentId(), '>=', dayKey(from)), orderBy(documentId())),
  );
  const byDay = new Map(snap.docs.map((d) => {
    const { last: _last, ...counts } = d.data() as Record<string, unknown>;
    return [d.id, Object.fromEntries(Object.entries(counts).filter(([, v]) => typeof v === 'number')) as Record<string, number>];
  }));
  const out: DayStats[] = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(from);
    d.setUTCDate(from.getUTCDate() + i);
    const k = dayKey(d);
    out.push({ day: k, counts: byDay.get(k) ?? {} });
  }
  return out;
}

// ---- agency operations: departures, bookings, crew, media ----

/**
 * departures/{auto id}: one dated run of an agency's trip. When `public`, the app shows it on
 * the trip's page with the seats left; `crew` holds ids from crew/ (opaque, the names stay private).
 */
export type DepartureStatus = 'open' | 'full' | 'cancelled' | 'done';
export type DepartureDoc = {
  agencyId: string;
  offerId: string;
  offerTitle: string;
  /** yyyy-mm-dd */
  start: string;
  end: string;
  seats: number;
  /** people in the confirmed bookings of this departure, kept up to date by the dashboard */
  seatsTaken: number;
  status: DepartureStatus;
  public: boolean;
  crew: string[];
  note: string;
  updatedAt?: Timestamp;
};

/** bookings/{auto id}: a confirmed booking, private to the agency and the admins. */
export type BookingStatus = 'confirmed' | 'cancelled' | 'done';
export type Currency = 'DZD' | 'EUR' | 'USD';
export type Payment = { amount: number; date: string; method: string; note: string };
export type Participant = { name: string; nationality: string; passport: string; birth: string; note: string };
export type BookingDoc = {
  agencyId: string;
  departureId: string;
  offerTitle: string;
  requestId: string;
  name: string;
  contact: string;
  email: string;
  people: number;
  total: number;
  currency: Currency;
  payments: Payment[];
  participants: Participant[];
  notes: string;
  status: BookingStatus;
  /** messages sent to the customer from « المتابعة » (balance, info, thanks…) */
  log?: ContactLog[];
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
};

export type ContactLog = { kind: string; date: string };

/** crew/{auto id}: the agency's guides, drivers, cooks and vehicles. Private. */
export type CrewKind = 'guide' | 'driver' | 'cook' | 'helper' | 'vehicle';
export type CrewDoc = {
  agencyId: string;
  kind: CrewKind;
  name: string;
  phone: string;
  /** languages for a guide, plate and model for a vehicle… */
  detail: string;
  /** places in a vehicle */
  seats: number;
  active: boolean;
  updatedAt?: Timestamp;
};

/** agencyMedia/{agencyId}: logo and cover photo, small data: images (the app reads them). */
export type AgencyMediaDoc = { agencyId: string; logo: string; cover: string; public: boolean; updatedAt?: Timestamp };

export const CREW_KIND: Record<CrewKind, string> = {
  guide: 'مرشد',
  driver: 'سائق',
  cook: 'طبّاخ',
  helper: 'مساعد / جمّال',
  vehicle: 'سيارة',
};

export const CURRENCY: Record<Currency, string> = { DZD: 'دج', EUR: '€', USD: '$' };

const fmtNum = new Intl.NumberFormat('ar-DZ-u-nu-latn');
export const money = (n: number, c: Currency) => `${fmtNum.format(Math.round(n))} ${CURRENCY[c]}`;

export const paid = (b: Pick<BookingDoc, 'payments'>) => b.payments.reduce((s, p) => s + (p.amount || 0), 0);

export const todayIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/** "12 مارس – 18 مارس 2027" */
export function dateRange(start: string, end: string, lang: 'ar' | 'fr' | 'en' = 'ar') {
  const locale = lang === 'fr' ? 'fr-FR' : lang === 'en' ? 'en-GB' : 'ar-DZ-u-nu-latn';
  const f = (s: string, year: boolean) =>
    s ? new Date(`${s}T12:00:00`).toLocaleDateString(locale, { day: 'numeric', month: 'long', ...(year ? { year: 'numeric' } : {}) }) : '…';
  return end && end !== start ? `${f(start, false)} – ${f(end, true)}` : f(start, true);
}

/** Two date ranges share at least one day. */
export const overlaps = (a: { start: string; end: string }, b: { start: string; end: string }) =>
  a.start <= (b.end || b.start) && b.start <= (a.end || a.start);

/** Writes the seats taken by the confirmed bookings of one departure. */
export async function syncSeats(departureId: string, bookings: WithId<BookingDoc>[]) {
  if (!departureId) return;
  const taken = bookings.filter((b) => b.departureId === departureId && b.status !== 'cancelled').reduce((s, b) => s + b.people, 0);
  await setDoc(doc(db, 'departures', departureId), { seatsTaken: taken, updatedAt: serverTimestamp() }, { merge: true });
}

/** Resizes a picked image file to a data: URL (webp) no wider/taller than `max`. */
export function imageToDataUrl(file: File, max: number, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/webp', quality));
    };
    img.onerror = () => reject(new Error('تعذّرت قراءة الصورة'));
    img.src = url;
  });
}

/** Live single document; undefined while loading, null when it does not exist. */
export function useDoc<T>(name: string, id: string | undefined) {
  const [row, setRow] = useState<T | null | undefined>(undefined);
  useEffect(() => {
    if (!id) return;
    return onSnapshot(
      doc(db, name, id),
      (s) => setRow(s.exists() ? (s.data() as T) : null),
      () => setRow(null),
    );
  }, [name, id]);
  return row;
}

// ---- quotes: priced proposals sent to customers ----

export type Lang = 'ar' | 'fr' | 'en';
export type QuoteStatus = 'draft' | 'sent' | 'accepted' | 'declined';
export type QuoteItem = { label: string; qty: number; unitPrice: number };
export type QuoteDay = { title: string; text: string };

/** quotes/{auto id}: a proposal written for one customer, private to the agency. */
export type QuoteDoc = {
  agencyId: string;
  requestId: string;
  offerId: string;
  clientName: string;
  contact: string;
  email: string;
  lang: Lang;
  title: string;
  /** yyyy-mm-dd, or '' when the dates are not fixed */
  start: string;
  end: string;
  people: number;
  intro: string;
  days: QuoteDay[];
  includes: string[];
  excludes: string[];
  items: QuoteItem[];
  currency: Currency;
  notes: string;
  validUntil: string;
  /** when to follow up with the customer (yyyy-mm-dd) */
  followUp: string;
  status: QuoteStatus;
  /** id of its public copy in sharedQuotes/, once shared */
  sharedId: string;
  sentAt: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
};

/** sharedQuotes/{random id}: what the customer sees at /q/<id>. No contact details of the customer. */
export type SharedQuoteDoc = Pick<
  QuoteDoc,
  'agencyId' | 'lang' | 'title' | 'start' | 'end' | 'people' | 'intro' | 'days' | 'includes' | 'excludes' | 'items' | 'currency' | 'notes' | 'validUntil'
> & {
  clientName: string;
  agencyName: string;
  agencyPhone: string;
  agencyWhatsapp: string;
  agencyEmail: string;
  total: number;
  updatedAt?: Timestamp;
};

export const QUOTE_STATUS: Record<QuoteStatus, { label: string; tone: string }> = {
  draft: { label: 'مسودة', tone: '' },
  sent: { label: 'أُرسل', tone: 'accent' },
  accepted: { label: 'قُبل', tone: 'good' },
  declined: { label: 'رُفض', tone: 'bad' },
};

export const LANG_LABEL: Record<Lang, string> = { ar: 'العربية', fr: 'الفرنسية', en: 'الإنجليزية' };

export const quoteTotal = (q: Pick<QuoteDoc, 'items'>) => q.items.reduce((s, i) => s + (i.qty || 0) * (i.unitPrice || 0), 0);

export const addDays = (iso: string, n: number) => {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const digits = (s: string) => s.replace(/[^\d]/g, '');

// ---- agency sign-up: an agency applies, an admin approves ----

export type ApplicationStatus = 'pending' | 'approved' | 'rejected';

/** agencyApplications/{Google e-mail}: one sign-up request per account, until an admin approves it. */
export type AgencyApplicationDoc = {
  applicant: string;
  name: string;
  city: string;
  phone: string;
  whatsapp: string;
  email: string;
  website: string;
  license: string;
  description: string;
  message: string;
  status: ApplicationStatus;
  /** the admin's reason when rejected */
  note: string;
  /** the agency created on approval */
  agencyId: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
};
