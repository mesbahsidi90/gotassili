import { createElement, forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import { View } from 'react-native';

import { usePanoSrc } from './pano-src';
import { buildVrHtml } from './vr-html';
import type { VrHandle, VrProps } from './vr-view';

export type { VrHandle, VrProps } from './vr-view';

/** Web preview of the headset view: same page in an iframe; drag with the mouse when there is no gyroscope. */
export const VrView = forwardRef<VrHandle, VrProps>(function VrView({ siteId, image, onMessage, ...opts }, ref) {
  const frame = useRef<HTMLIFrameElement | null>(null);
  const src = usePanoSrc(siteId, image, (message) => onMessage({ type: 'error', message }));
  const { stereo, rtl } = opts;
  // Built once per photo, mode and language; later guide moves go through rtGuide().
  const html = useMemo(
    () => (src ? buildVrHtml({ ...opts, image: src, bridge: 'web' }) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [src, stereo, rtl],
  );

  useEffect(() => {
    const handler = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow) return;
      try {
        const m = JSON.parse(String(e.data));
        if (m.source === 'rouh-vr') onMessage(m);
      } catch {}
    };
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, [onMessage]);

  useImperativeHandle(ref, () => ({
    guide: (i) => (frame.current?.contentWindow as any)?.rtGuide?.(i),
    recenter: () => (frame.current?.contentWindow as any)?.rtRecenter?.(),
  }));

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      {html && createElement('iframe', {
        ref: frame,
        srcDoc: html,
        title: 'VR',
        allow: 'accelerometer; gyroscope',
        style: { border: 0, width: '100%', height: '100%' },
      })}
    </View>
  );
});
