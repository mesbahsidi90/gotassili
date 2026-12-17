import { Asset } from 'expo-asset';
import { useEffect, useState } from 'react';

import { syncPano } from './remote-panos';

/** Web: the published photo's URL on Firebase Hosting when there is one, else the bundled one. */
export function usePanoSrc(siteId: string, image: number, _onError: (message: string) => void) {
  const [state, setState] = useState<{ key: string; src: string } | null>(null);
  const key = `${siteId}:${image}`;
  useEffect(() => {
    let alive = true;
    syncPano(siteId).then((url) => {
      if (alive) setState({ key, src: url ?? new URL(Asset.fromModule(image).uri, window.location.href).href });
    });
    return () => {
      alive = false;
    };
  }, [key, siteId, image]);
  return state?.key === key ? state.src : null;
}
