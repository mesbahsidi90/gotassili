import { Asset } from 'expo-asset';
import { useEffect, useState } from 'react';

import { syncPano } from './remote-panos';

/** Web: the published photo's URL on Firebase Hosting when there is one, else the bundled one. */
export function usePanoSrc(siteId: string, image: number | undefined, onError: (message: string) => void) {
  const [state, setState] = useState<{ key: string; src: string } | null>(null);
  const key = `${siteId}:${image}`;
  useEffect(() => {
    let alive = true;
    syncPano(siteId).then((url) => {
      if (!alive) return;
      if (url) setState({ key, src: url });
      else if (image !== undefined) setState({ key, src: new URL(Asset.fromModule(image).uri, window.location.href).href });
      else onError(`no photo of ${siteId}`);
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, siteId, image]);
  return state?.key === key ? state.src : null;
}
