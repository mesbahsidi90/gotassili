import type { Hotspot, SceneLink, Site } from '@/data/sites';
import type { L } from '@/i18n';

/** A photo of a tour's strip: the site's own photo first, then its other scenes. */
export type TourScene = {
  id: string;
  name: L;
  hotspots: Hotspot[];
  /** arrows to the other scenes */
  links: SceneLink[];
  /** read aloud with the play button; none when empty */
  narration?: L;
  /** photo bundled in the app, used until the published one is on the phone (first scene only) */
  image?: number;
};

const ENTRANCE: L = { ar: 'المدخل', fr: 'L’entrée', en: 'Entrance' };

/**
 * A scene with no arrows set gets two: ahead (on the ground in front, where the photo opens) to the
 * next scene, and behind to the previous one, like walking along a path.
 */
function defaultLinks(ids: string[], i: number): SceneLink[] {
  const out: SceneLink[] = [];
  if (ids[i + 1]) out.push({ yaw: 0, pitch: -32, to: ids[i + 1] });
  if (i > 0) out.push({ yaw: 180, pitch: -32, to: ids[i - 1] });
  return out;
}

export function tourScenes(site: Site): TourScene[] {
  const extra = (site.scenes ?? []).filter((s) => s.id && s.name?.ar);
  const ids = [site.id, ...extra.map((s) => s.id)];
  const ok = (links: SceneLink[] | undefined, i: number) =>
    Array.isArray(links) ? links.filter((l) => ids.includes(l.to) && l.to !== ids[i]) : defaultLinks(ids, i);
  return [
    { id: site.id, name: site.sceneName ?? ENTRANCE, hotspots: site.hotspots, links: ok(site.links, 0), narration: site.narration?.ar ? site.narration : site.description, image: site.pano },
    ...extra.map((s, k) => ({
      id: s.id,
      name: s.name,
      hotspots: Array.isArray(s.hotspots) ? s.hotspots : [],
      links: ok(s.links, k + 1),
      narration: s.narration?.ar ? s.narration : undefined,
    })),
  ];
}
