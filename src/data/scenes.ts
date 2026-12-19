import type { Hotspot, Site } from '@/data/sites';
import type { L } from '@/i18n';

/** A photo of a tour's strip: the site's own photo first, then its other scenes. */
export type TourScene = {
  id: string;
  name: L;
  hotspots: Hotspot[];
  /** photo bundled in the app, used until the published one is on the phone (first scene only) */
  image?: number;
};

const ENTRANCE: L = { ar: 'المدخل', fr: 'L’entrée', en: 'Entrance' };

export function tourScenes(site: Site): TourScene[] {
  return [
    { id: site.id, name: site.sceneName ?? ENTRANCE, hotspots: site.hotspots, image: site.pano },
    ...(site.scenes ?? []).filter((s) => s.id && s.name?.ar).map((s) => ({ id: s.id, name: s.name, hotspots: Array.isArray(s.hotspots) ? s.hotspots : [] })),
  ];
}
