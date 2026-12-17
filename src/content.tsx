import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useEffect, useMemo, useState, type ReactNode } from 'react';

import { listWhereTrue } from '@/data/firestore';
import { SITES, type Hotspot, type Site } from '@/data/sites';
import { STAYS, type Stay } from '@/data/stays';
import type { L } from '@/i18n';

/**
 * Content edited in the admin dashboard (Firestore), on top of the content bundled in the app.
 * The last version received is kept on the phone, so the app shows it offline; with nothing
 * received yet, the bundled content is shown.
 */

type RemoteSite = {
  id: string;
  name: L;
  place: L;
  tag: L;
  description: L;
  durationFromDjanet: L;
  difficulty: L;
  map?: { x: number; y: number };
  hotspots: Hotspot[];
  order: number;
};

export type Agency = {
  id: string;
  name: string;
  city: string;
  phone: string;
  whatsapp: string;
  email: string;
  website: string;
  description: L;
  verified: boolean;
};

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
};

/** news/{id}: announcements and events written in the dashboard. Dates are YYYY-MM-DD. */
export type News = {
  id: string;
  kind: 'news' | 'event' | 'alert';
  title: L;
  body: L;
  place: L;
  date: string;
  endDate: string;
  pinned: boolean;
};

type Remote = { sites: RemoteSite[]; agencies: Agency[]; offers: Offer[]; news?: News[]; hotels?: Stay[] };

const KEY = 'rouh-tassili/content/v1';

async function fetchRemote(): Promise<Remote> {
  const [sites, agencies, offers, news, hotels] = await Promise.all([
    listWhereTrue<RemoteSite>('sites', 'published'),
    listWhereTrue<Agency>('agencies', 'active'),
    listWhereTrue<Offer>('offers', 'active'),
    listWhereTrue<News>('news', 'published'),
    listWhereTrue<Stay>('hotels', 'active').catch(() => [] as Stay[]),
  ]);
  return { sites, agencies, offers, news, hotels };
}

/** Bundled sites with the dashboard's text. Once the dashboard holds sites, it decides which are shown. */
function mergeSites(remote: RemoteSite[]): Site[] {
  if (remote.length === 0) return SITES;
  const out: (Site & { order: number })[] = [];
  for (const base of SITES) {
    const r = remote.find((x) => x.id === base.id);
    if (!r) continue; // hidden in the dashboard
    out.push({
      ...base,
      name: r.name ?? base.name,
      place: r.place ?? base.place,
      tag: r.tag ?? base.tag,
      description: r.description ?? base.description,
      durationFromDjanet: r.durationFromDjanet ?? base.durationFromDjanet,
      difficulty: r.difficulty ?? base.difficulty,
      map: r.map ?? base.map,
      hotspots: Array.isArray(r.hotspots) ? r.hotspots : base.hotspots,
      order: r.order ?? 99,
    });
  }
  return out.sort((a, b) => a.order - b.order);
}

const today = () => new Date().toISOString().slice(0, 10);

/** Drops finished events and alerts; news stays. Events soonest first, the rest newest first. */
function currentNews(all: News[]): { events: News[]; posts: News[] } {
  const now = today();
  const live = all.filter((n) => n.kind === 'news' || (n.endDate || n.date) >= now);
  return {
    events: live.filter((n) => n.kind === 'event').sort((a, b) => a.date.localeCompare(b.date)),
    posts: live.filter((n) => n.kind !== 'event').sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.date.localeCompare(a.date)),
  };
}

type Content = { sites: Site[]; agencies: Agency[]; offers: Offer[]; events: News[]; posts: News[]; highlight: News | null; stays: Stay[] };

const EMPTY: Content = { sites: SITES, agencies: [], offers: [], events: [], posts: [], highlight: null, stays: STAYS };
const Ctx = createContext<Content>(EMPTY);

export function ContentProvider({ children }: { children: ReactNode }) {
  const [remote, setRemote] = useState<Remote | null>(null);

  useEffect(() => {
    let alive = true;
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw && alive) setRemote((cur) => cur ?? (JSON.parse(raw) as Remote));
      })
      .catch(() => {});
    fetchRemote()
      .then((fresh) => {
        if (!alive) return;
        setRemote(fresh);
        AsyncStorage.setItem(KEY, JSON.stringify(fresh)).catch(() => {});
      })
      .catch(() => {}); // offline: keep the saved or bundled content
    return () => {
      alive = false;
    };
  }, []);

  const value = useMemo<Content>(() => {
    if (!remote) return EMPTY;
    const agencyIds = new Set(remote.agencies.map((a) => a.id));
    const { events, posts } = currentNews(remote.news ?? []);
    return {
      sites: mergeSites(remote.sites),
      agencies: remote.agencies,
      offers: remote.offers.filter((o) => agencyIds.has(o.agencyId)).sort((a, b) => a.order - b.order),
      events,
      posts,
      // shown on the home screen: an alert first, then anything pinned
      highlight: posts.find((n) => n.kind === 'alert') ?? [...events, ...posts].find((n) => n.pinned) ?? null,
      // the dashboard's list once it has one, else the guidebook list bundled in the app
      stays: remote.hotels?.length ? [...remote.hotels].sort((a, b) => a.order - b.order) : STAYS,
    };
  }, [remote]);

  return <Ctx value={value}>{children}</Ctx>;
}

export const useContent = () => use(Ctx);
export const useSites = () => use(Ctx).sites;
export function useSite(id: string | undefined) {
  const sites = useSites();
  return sites.find((s) => s.id === id) ?? SITES.find((s) => s.id === id);
}
