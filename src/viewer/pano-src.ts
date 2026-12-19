import { Asset } from 'expo-asset';
import { File } from 'expo-file-system';
import { useEffect, useState } from 'react';

import { cachedPano, syncPano } from './remote-panos';

/**
 * The 360 photo of a site or scene (by id) as a data: URI, ready to pass inline to a WebView (works offline).
 * Uses the real photo from Firebase Hosting once it is on the phone (see remote-panos.ts),
 * otherwise the photo bundled in the app. null while loading.
 */
export function usePanoSrc(siteId: string, image: number | undefined, onError: (message: string) => void) {
  const [state, setState] = useState<{ key: string; src: string } | null>(null);
  const key = `${siteId}:${image}`;

  useEffect(() => {
    let alive = true;
    const show = async (uri: string) => {
      const base64 = await new File(uri).base64();
      const mime = /\.png$/i.test(uri) ? 'image/png' : 'image/jpeg';
      if (alive) setState({ key, src: `data:${mime};base64,${base64}` });
    };
    const bundled = async () => {
      // scenes after the first have no photo in the app: they need one download with network
      if (image === undefined) throw new Error(`no photo of ${siteId} on this phone yet`);
      const asset = await Asset.fromModule(image).downloadAsync();
      return asset.localUri ?? asset.uri;
    };
    (async () => {
      try {
        const cached = cachedPano(siteId);
        if (cached) {
          await show(cached);
          void syncPano(siteId); // a newer photo, if published, is ready next time
        } else {
          await show((await syncPano(siteId)) ?? (await bundled()));
        }
      } catch (e) {
        try {
          await show(await bundled());
        } catch {
          onError(String(e));
        }
      }
    })();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return state?.key === key ? state.src : null;
}
