/**
 * Real 360° photos live on Firebase Hosting (https://rouh-tassili.web.app/panos/…), published with
 * `npm run panos:publish`. The app downloads each one the first time its tour opens and keeps it
 * on the phone, so tours work offline on the plateau. The small photo bundled in the app is used
 * until a download has succeeded (first open without network, or a site with no photo online yet).
 */
import { Directory, File, Paths } from 'expo-file-system';

export const PANOS_HOST = 'https://rouh-tassili.web.app';

type Manifest = { panos: Record<string, { path: string; bytes: number; thumb?: string }> };

let manifest: Promise<Manifest | null> | null = null;

/** Fetches panos/manifest.json once per app session; null when offline or unreachable. */
export function loadManifest(): Promise<Manifest | null> {
  manifest ??= (async () => {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 8000);
    try {
      const res = await fetch(`${PANOS_HOST}/panos/manifest.json`, { signal: ctrl.signal, cache: 'no-store' });
      return res.ok ? ((await res.json()) as Manifest) : null;
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  })().then((m) => {
    if (!m) manifest = null; // try again next time a tour opens
    return m;
  });
  return manifest;
}

const dir = () => new Directory(Paths.document, 'panos');

/** Address of a scene's small thumbnail (for the tour's strip), or null when offline or not published. */
export async function thumbUrl(id: string): Promise<string | null> {
  const thumb = (await loadManifest())?.panos[id]?.thumb;
  return thumb ? `${PANOS_HOST}/${thumb}` : null;
}

/** Photos of this site already on the phone (normally zero or one). */
function cachedFiles(siteId: string): File[] {
  const d = dir();
  if (!d.exists) return [];
  return d.list().filter((f): f is File => f instanceof File && f.name.startsWith(`${siteId}.`) && !f.name.endsWith('.part'));
}

/** The stored photo for this site, if one was downloaded before. */
export function cachedPano(siteId: string): string | null {
  return cachedFiles(siteId)[0]?.uri ?? null;
}

/**
 * Makes sure the newest published photo of this site is on the phone. Returns its file uri,
 * or null when there is nothing online for this site or the download failed. Older copies are removed.
 */
export async function syncPano(siteId: string): Promise<string | null> {
  const m = await loadManifest();
  const entry = m?.panos[siteId];
  if (!entry) return null;

  const name = entry.path.split('/').pop()!;
  const d = dir();
  d.create({ intermediates: true, idempotent: true });
  const target = new File(d, name);
  if (target.exists && target.size === entry.bytes) return target.uri;

  const part = new File(d, `${name}.part`);
  try {
    await File.downloadFileAsync(`${PANOS_HOST}/${entry.path}`, part, { idempotent: true });
    if (part.size !== entry.bytes) throw new Error(`incomplete download of ${name}`);
    if (target.exists) target.delete();
    part.move(target);
  } catch {
    if (part.exists) part.delete();
    return null;
  }
  for (const old of cachedFiles(siteId)) if (old.name !== name) old.delete();
  return target.uri;
}
