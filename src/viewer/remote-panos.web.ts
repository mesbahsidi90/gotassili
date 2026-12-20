/** Web: the browser caches the photos itself, so this only finds the published address of a site's photo. */
export const PANOS_HOST = 'https://rouh-tassili.web.app';

type Manifest = { panos: Record<string, { path: string; bytes: number; thumb?: string; web?: string }> };

let manifest: Promise<Manifest | null> | null = null;

export function loadManifest(): Promise<Manifest | null> {
  manifest ??= fetch(`${PANOS_HOST}/panos/manifest.json`, { cache: 'no-store' })
    .then((r) => (r.ok ? (r.json() as Promise<Manifest>) : null))
    .catch(() => null);
  return manifest;
}

export async function thumbUrl(id: string): Promise<string | null> {
  const thumb = (await loadManifest())?.panos[id]?.thumb;
  return thumb ? `${PANOS_HOST}/${thumb}` : null;
}

export function cachedPano(): string | null {
  return null;
}

export async function syncPano(siteId: string): Promise<string | null> {
  const entry = (await loadManifest())?.panos[siteId];
  // the lighter copy made for the website, when there is one
  return entry ? `${PANOS_HOST}/${entry.web ?? entry.path}` : null;
}
