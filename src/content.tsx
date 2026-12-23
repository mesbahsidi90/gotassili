import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useEffect, useMemo, useState, type ReactNode } from 'react';

import { today as localToday, type Departure } from '@/data/departures';
import { listWhereTrue } from '@/data/firestore';
import { SITES, type Hotspot, type Scene, type SceneLink, type Site } from '@/data/sites';
import { SEED_OFFERS } from '@/data/offer-seeds';
import type { Offer } from '@/data/offer-types';
import { STAYS, type Stay } from '@/data/stays';
import { OLD_STORY, STORIES, type StoryGroup } from '@/data/stories';
import { ESSENTIALS, type Essential } from '@/data/essentials';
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
  sceneName?: L;
  scenes?: Scene[];
  era?: L;
  links?: SceneLink[];
  narration?: L;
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
  /** data: images set by the agency in its dashboard (agencyMedia/{id}) */
  logo?: string;
  cover?: string;
};

export type { Departure } from '@/data/departures';
export type { Offer, PriceTier, TripDay } from '@/data/offer-types';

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

type RemoteStory = StoryGroup & { order?: number };
type RemoteEssential = Partial<Omit<Essential, 'id'>> & { id: string };
type Media = { id: string; logo?: string; cover?: string };
type Remote = { sites: RemoteSite[]; agencies: Agency[]; offers: Offer[]; departures?: Departure[]; media?: Media[]; news?: News[]; hotels?: Stay[]; stories?: RemoteStory[]; essentials?: RemoteEssential[] };

const KEY = 'rouh-tassili/content/v1';

async function fetchRemote(): Promise<Remote> {
  const [sites, agencies, offers, news, hotels, stories, essentials, departures, media] = await Promise.all([
    listWhereTrue<RemoteSite>('sites', 'published'),
    listWhereTrue<Agency>('agencies', 'active'),
    listWhereTrue<Offer>('offers', 'active'),
    listWhereTrue<News>('news', 'published'),
    listWhereTrue<Stay>('hotels', 'active').catch(() => [] as Stay[]),
    listWhereTrue<RemoteStory>('stories', 'published').catch(() => [] as RemoteStory[]),
    listWhereTrue<RemoteEssential>('essentials', 'published').catch(() => [] as RemoteEssential[]),
    listWhereTrue<Departure>('departures', 'public').catch(() => [] as Departure[]),
    listWhereTrue<Media>('agencyMedia', 'public').catch(() => [] as Media[]),
  ]);
  return { sites, agencies, offers, news, hotels, stories, essentials, departures, media };
}

const isL = (o: object): o is L => typeof (o as L).ar === 'string';

/** The app's own English for each Arabic text of its sites. */
const ENGLISH = new Map<string, string>();
(function collect(o: unknown) {
  if (!o || typeof o !== 'object') return;
  if (isL(o)) ENGLISH.set(o.ar, o.en);
  else Object.values(o).forEach(collect);
})(SITES);

/** The dashboard's sites were saved before the app had English: a text still as in the app takes the app's English. */
function withEnglish<T>(o: T): T {
  if (!o || typeof o !== 'object') return o;
  if (Array.isArray(o)) return o.map(withEnglish) as T;
  if (isL(o)) return o.en ? o : { ...o, en: ENGLISH.get(o.ar) ?? o.en };
  return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, withEnglish(v)])) as T;
}

/** Bundled sites with the dashboard's text. Once the dashboard holds sites, it decides which are shown. */
function mergeSites(remote: RemoteSite[]): Site[] {
  if (remote.length === 0) return SITES;
  const out: (Site & { order: number })[] = [];
  for (const base of SITES) {
    const r = withEnglish(remote.find((x) => x.id === base.id));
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
      sceneName: r.sceneName?.ar ? r.sceneName : base.sceneName,
      scenes: Array.isArray(r.scenes) ? r.scenes : base.scenes,
      era: r.era?.ar ? r.era : base.era,
      links: Array.isArray(r.links) ? r.links : base.links,
      narration: r.narration?.ar ? r.narration : base.narration,
      order: r.order ?? 99,
    });
  }
  return out.sort((a, b) => a.order - b.order);
}

/** Published stories in order, without empty ones; the bundled stories while there are none. */
function cleanStories(remote: RemoteStory[]): StoryGroup[] {
  const ok = remote
    .filter((g) => g.label && Array.isArray(g.slides) && g.slides.length > 0)
    .map((g) => ({ ...g, slides: g.slides.filter((x) => x && x.photo && x.title) }))
    .filter((g) => g.slides.length > 0)
    .sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
  if (!ok.length) return STORIES;
  const [tales] = STORIES;
  return ok.some((g) => g.id === OLD_STORY) && !ok.some((g) => g.id === tales.id) ? [tales, ...ok] : ok;
}

/** The four essentials pages, each with the dashboard's text when it published one (the drawing stays the app's). */
function mergeEssentials(remote: RemoteEssential[]): Essential[] {
  return ESSENTIALS.map((base) => {
    const r = remote.find((x) => x.id === base.id);
    if (!r?.title?.ar || !Array.isArray(r.sections) || r.sections.length === 0) return base;
    return {
      ...base,
      title: r.title,
      teaser: r.teaser ?? base.teaser,
      sections: r.sections.filter((x) => x && x.title?.ar),
      note: r.note?.ar ? r.note : undefined,
    };
  });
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

type Content = { sites: Site[]; agencies: Agency[]; offers: Offer[]; departures: Departure[]; events: News[]; posts: News[]; highlight: News | null; stays: Stay[]; stories: StoryGroup[]; essentials: Essential[] };

const EMPTY: Content = { sites: SITES, agencies: [], offers: [], departures: [], events: [], posts: [], highlight: null, stays: STAYS, stories: STORIES, essentials: ESSENTIALS };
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
      agencies: remote.agencies.map((a) => {
        const m = remote.media?.find((x) => x.id === a.id);
        return m ? { ...a, logo: m.logo || undefined, cover: m.cover || undefined } : a;
      }),
      // the coming departures still open or full, soonest first
      departures: (remote.departures ?? [])
        .filter((d) => (d.status === 'open' || d.status === 'full') && (d.end || d.start) >= localToday() && agencyIds.has(d.agencyId))
        .sort((a, b) => a.start.localeCompare(b.start)),
      // in development, the ready trips not yet imported from the dashboard show too, to preview their page
      offers: [...remote.offers, ...(__DEV__ ? SEED_OFFERS.filter((s) => !remote.offers.some((o) => o.id === s.id)) : [])]
        .filter((o) => agencyIds.has(o.agencyId))
        .sort((a, b) => a.order - b.order),
      events,
      posts,
      // shown on the home screen: an alert first, then anything pinned
      highlight: posts.find((n) => n.kind === 'alert') ?? [...events, ...posts].find((n) => n.pinned) ?? null,
      // the dashboard's list once it has one, else the guidebook list bundled in the app
      stays: remote.hotels?.length ? [...remote.hotels].sort((a, b) => a.order - b.order) : STAYS,
      // the dashboard's stories once it has published some, else the ones bundled in the app
      stories: cleanStories(remote.stories ?? []),
      essentials: mergeEssentials(remote.essentials ?? []),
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
