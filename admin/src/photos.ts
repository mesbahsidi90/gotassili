import { PHOTOS, type PhotoKey } from '@/data/photos';

import film from '../../assets/film/jebrine.jpg?url';

/** The app's own photos (assets/photos), as URLs the dashboard can show. */
const files = import.meta.glob('../../assets/photos/*.jpg', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const byKey = new Map(Object.entries(files).map(([path, url]) => [path.split('/').pop()!.replace(/\.jpg$/, ''), url]));

export const APP_PHOTOS = (Object.keys(PHOTOS) as PhotoKey[])
  .filter((k) => byKey.has(k))
  .map((k) => ({ key: k, url: byKey.get(k)!, caption: PHOTOS[k].caption.ar, credit: `${PHOTOS[k].author} · ${PHOTOS[k].license}` }));

export const isUrl = (v: string) => /^https:\/\//.test(v);

/** Picture for a story photo value: an app photo key, the film's picture or an https:// address. */
export const photoUrl = (v: string) => (isUrl(v) ? v : v === 'film' ? film : byKey.get(v) ?? byKey.get('hero') ?? '');
