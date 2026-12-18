import type { L } from '@/i18n';

/**
 * Offline satellite map: one Web Mercator image made of zoom-11 tiles (about 70 m per pixel),
 * Sentinel-2 cloudless 2016 by EOX, CC BY 4.0. Bounds are the outer edges of the image.
 */
export const MAP = {
  src: require('@/assets/images/tassili-map.jpg') as number,
  width: 2816,
  height: 2560,
  west: 8.0859375,
  east: 10.01953125,
  north: 25.641526373065755,
  south: 24.04646399966657,
  credit: 'Sentinel-2 cloudless 2016 · s2maps.eu by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016) · CC BY 4.0',
};

export type LatLon = { lat: number; lon: number };

/**
 * Approximate position of each site (where its rock art or main sight is). Sources: Wikidata
 * (Sefar Q22689835, Iherir Q13401531, Erg Admer Q23827152, Djanet Q1014380), GPS waypoints
 * published by travellers (La Vache qui pleure) and the Natural Arches of Tassili catalogue
 * (Jabbaren and Tin Tazarift areas, converted from UTM 32R). To be checked on the ground.
 */
export const SITE_GEO: Record<string, LatLon> = {
  sefar: { lat: 24.687, lon: 9.651 },
  jabbaren: { lat: 24.4739, lon: 9.7236 },
  tin: { lat: 24.6619, lon: 9.7128 },
  vache: { lat: 24.3804, lon: 9.4324 },
  iherir: { lat: 25.4119, lon: 8.4131 },
  admer: { lat: 24.2225, lon: 9.2422 },
};

export const DJANET: LatLon = { lat: 24.555, lon: 9.4853 };

const mercY = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));

/** Position on the map image, in image pixels. */
export function toMap({ lat, lon }: LatLon) {
  const x = ((lon - MAP.west) / (MAP.east - MAP.west)) * MAP.width;
  const y = ((mercY(MAP.north) - mercY(lat)) / (mercY(MAP.north) - mercY(MAP.south))) * MAP.height;
  return { x, y, inside: x >= 0 && y >= 0 && x <= MAP.width && y <= MAP.height };
}

const rad = (d: number) => (d * Math.PI) / 180;

/** Distance in km (haversine). */
export function distanceKm(a: LatLon, b: LatLon) {
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

/** Compass direction from a to b, 0 = north, clockwise. */
export function bearing(a: LatLon, b: LatLon) {
  const y = Math.sin(rad(b.lon - a.lon)) * Math.cos(rad(b.lat));
  const x = Math.cos(rad(a.lat)) * Math.sin(rad(b.lat)) - Math.sin(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.cos(rad(b.lon - a.lon));
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

const COMPASS: L[] = [
  { ar: 'شمالًا', fr: 'au nord', en: 'north' },
  { ar: 'شمال شرق', fr: 'au nord-est', en: 'north-east' },
  { ar: 'شرقًا', fr: 'à l’est', en: 'east' },
  { ar: 'جنوب شرق', fr: 'au sud-est', en: 'south-east' },
  { ar: 'جنوبًا', fr: 'au sud', en: 'south' },
  { ar: 'جنوب غرب', fr: 'au sud-ouest', en: 'south-west' },
  { ar: 'غربًا', fr: 'à l’ouest', en: 'west' },
  { ar: 'شمال غرب', fr: 'au nord-ouest', en: 'north-west' },
];

export const compass = (deg: number) => COMPASS[Math.round(deg / 45) % 8];
