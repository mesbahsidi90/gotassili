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
  updatedAt?: Timestamp;
};

/** requests/{auto id}: a booking request sent from the app to one agency. */
export type RequestStatus = 'new' | 'contacted' | 'done' | 'cancelled';
export type RequestDoc = {
  agencyId: string;
  offerId?: string;
  offerTitle?: string;
  name: string;
  contact: string;
  people: number;
  date?: string;
  message?: string;
  lang?: 'ar' | 'fr' | 'en';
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
  currency?: 'EUR' | 'USD' | 'DZD';
  dates?: L;
  payment?: L;
  /** written by the agency itself: while hidden, it waits for an admin */
  byAgency?: boolean;
  updatedAt?: Timestamp;
};

/** stories/{id}: a round story at the top of the app's home screen, and its full-screen slides. */
export type StorySlideDoc = { photo: string; title: L; text: L; link?: { label: L; to: string }; credit?: string };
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
