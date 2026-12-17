import { Asset } from 'expo-asset';
import { createElement, forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';

import type { Hotspot } from '@/data/sites';
import { colors } from '@/theme';

import { syncPano } from './remote-panos';
import { buildViewerHtml, type ViewerMessage } from './viewer-html';

export type PanoramaHandle = { turn: (degrees: number) => void; mark: (index: number) => void; pick: (on: boolean) => void };

type Props = { siteId: string; image: number; hotspots: Hotspot[]; onMessage: (m: ViewerMessage) => void };

/** Web preview of the 360° viewer: same Pannellum page in an iframe (react-native-webview has no web support). */
export const Panorama = forwardRef<PanoramaHandle, Props>(function Panorama({ siteId, image, hotspots, onMessage }, ref) {
  const frame = useRef<HTMLIFrameElement | null>(null);
  // Published photo from Firebase Hosting when there is one, else the bundled one.
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    setSrc(null);
    syncPano(siteId).then((url) => {
      if (alive) setSrc(url ?? new URL(Asset.fromModule(image).uri, window.location.href).href);
    });
    return () => {
      alive = false;
    };
  }, [siteId, image]);
  const html = useMemo(() => (src ? buildViewerHtml(src, hotspots, 'web') : null), [src, hotspots]);

  useEffect(() => {
    const handler = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow) return;
      try {
        const m = JSON.parse(String(e.data));
        if (m.source === 'rouh-viewer') onMessage(m);
      } catch {}
    };
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, [onMessage]);

  useImperativeHandle(ref, () => ({
    turn: (d) => (frame.current?.contentWindow as any)?.rtTurn?.(d),
    mark: (i) => (frame.current?.contentWindow as any)?.rtMark?.(i),
    pick: (on) => (frame.current?.contentWindow as any)?.rtPick?.(on),
  }));

  return (
    <View style={{ flex: 1, backgroundColor: colors.viewerBg }}>
      {html && createElement('iframe', {
        ref: frame,
        srcDoc: html,
        title: 'جولة 360',
        style: { border: 0, width: '100%', height: '100%' },
      })}
    </View>
  );
});
