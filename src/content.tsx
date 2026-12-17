import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useEffect, useMemo, useState, type ReactNode } from 'react';

import { listWhereTrue } from '@/data/firestore';
import { SITES, type Hotspot, type Site } from '@/data/sites';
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

type Remote = { sites: RemoteSite[]; agencies: Agency[]; offers: Offer[] };

const KEY = 'rouh-tassili/content/v1';

async function fetchRemote(): Promise<Remote> {
  const [sites, agencies, offers] = await Promise.all([
    listWhereTrue<RemoteSite>('sites', 'published'),
    listWhereTrue<Agency>('agencies', 'active'),
    listWhereTrue<Offer>('offers', 'active'),
  ]);
  return { sites, agencies, offers };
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

type Content = { sites: Site[]; agencies: Agency[]; offers: Offer[] };

const Ctx = createContext<Content>({ sites: SITES, agencies: [], offers: [] });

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
    if (!remote) return { sites: SITES, agencies: [], offers: [] };
    const agencyIds = new Set(remote.agencies.map((a) => a.id));
    return {
      sites: mergeSites(remote.sites),
      agencies: remote.agencies,
      offers: remote.offers.filter((o) => agencyIds.has(o.agencyId)).sort((a, b) => a.order - b.order),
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
