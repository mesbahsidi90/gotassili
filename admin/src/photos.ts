import { PHOTOS, type PhotoKey } from '@/data/photos';

import crocodile from '../../assets/film/crocodile.jpg?url';
import imzad from '../../assets/film/imzad.jpg?url';
import film from '../../assets/film/jebrine.jpg?url';
import ksour from '../../assets/film/ksour.jpg?url';

/** The films' pictures, by story photo value (as in src/data/stories.ts). */
const FILMS: Record<string, string> = { film, 'film-ksour': ksour, 'film-imzad': imzad, 'film-crocodile': crocodile };

/** The app's own photos (assets/photos), as URLs the dashboard can show. */
const files = import.meta.glob('../../assets/photos/*.jpg', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const byKey = new Map(Object.entries(files).map(([path, url]) => [path.split('/').pop()!.replace(/\.jpg$/, ''), url]));

export const APP_PHOTOS = (Object.keys(PHOTOS) as PhotoKey[])
  .filter((k) => byKey.has(k))
  .map((k) => ({ key: k, url: byKey.get(k)!, caption: PHOTOS[k].caption.ar, credit: `${PHOTOS[k].author} · ${PHOTOS[k].license}` }));

export const isUrl = (v: string) => /^https:\/\//.test(v);

/** Picture for a story photo value: an app photo key, a film's picture or an https:// address. */
export const photoUrl = (v: string) => (isUrl(v) ? v : FILMS[v] ?? byKey.get(v) ?? byKey.get('hero') ?? '');
