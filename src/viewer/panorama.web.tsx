import { createElement, forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import { View } from 'react-native';

import type { Hotspot, SceneLink } from '@/data/sites';
import { colors } from '@/theme';

import { usePanoSrc } from './pano-src';
import { buildViewerHtml, type ViewerMessage } from './viewer-html';

export type PanoramaHandle = { turn: (degrees: number) => void; mark: (index: number) => void; pick: (on: boolean) => void };

type Props = { siteId: string; image?: number; hotspots: Hotspot[]; links?: SceneLink[]; onMessage: (m: ViewerMessage) => void };

/** Web preview of the 360° viewer: same Pannellum page in an iframe (react-native-webview has no web support). */
export const Panorama = forwardRef<PanoramaHandle, Props>(function Panorama({ siteId, image, hotspots, links, onMessage }, ref) {
  const frame = useRef<HTMLIFrameElement | null>(null);
  const src = usePanoSrc(siteId, image, (message) => onMessage({ type: 'error', message }));
  const html = useMemo(() => (src ? buildViewerHtml(src, hotspots, 'web', links) : null), [src, hotspots, links]);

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
