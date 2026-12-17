import {
  collection,
  deleteDoc,
  doc,
  documentId,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import { useEffect, useState } from 'react';

import { SITES } from '@/data/sites';

import { db } from './firebase';
import type { L } from './l';

export type { L };
export const emptyL = (): L => ({ ar: '', fr: '' });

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
  published: boolean;
  order: number;
  updatedAt?: Timestamp;
};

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
  updatedAt?: Timestamp;
};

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
  updatedAt?: Timestamp;
};

export type WithId<T> = T & { id: string };

/** Live list of a collection, sorted by `order` then name. */
export function useCollection<T>(name: string) {
  const [rows, setRows] = useState<WithId<T>[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(
    () =>
      onSnapshot(
        collection(db, name),
        (snap) => setRows(snap.docs.map((d) => ({ id: d.id, ...(d.data() as T) }))),
        (e) => setError(e.message),
      ),
    [name],
  );
  return { rows, error };
}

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
