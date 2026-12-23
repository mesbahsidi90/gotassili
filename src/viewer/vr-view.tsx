import { forwardRef, useImperativeHandle, useMemo, useRef, type ComponentType, type Ref } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { WebView, type WebViewMessageEvent, type WebViewProps } from 'react-native-webview';

import { colors } from '@/theme';

import { usePanoSrc } from './pano-src';
import { PANOS_HOST } from './remote-panos';
import { buildVrHtml, type VrMessage, type VrOptions } from './vr-html';

const WebViewView = WebView as unknown as ComponentType<WebViewProps & { ref?: Ref<WebView> }>;

export type VrHandle = { guide: (index: number) => void; recenter: () => void };
export type VrProps = Omit<VrOptions, 'image' | 'bridge'> & { siteId: string; image?: number; onMessage: (m: VrMessage) => void };

/** Phone-headset 360 view (see vr-html.ts) in a WebView, photo passed inline so it works offline. */
export const VrView = forwardRef<VrHandle, VrProps>(function VrView({ siteId, image, onMessage, ...opts }, ref) {
  const web = useRef<WebView>(null);
  const src = usePanoSrc(siteId, image, (message) => onMessage({ type: 'error', message }));
  const { stereo, rtl } = opts;
  // Built once per photo, mode and language; later guide moves go through rtGuide().
  const html = useMemo(
    () => (src ? buildVrHtml({ ...opts, image: src, bridge: 'native' }) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [src, stereo, rtl],
  );

  useImperativeHandle(ref, () => ({
    guide: (i) => web.current?.injectJavaScript(`window.rtGuide&&window.rtGuide(${Number(i)});true;`),
    recenter: () => web.current?.injectJavaScript('window.rtRecenter&&window.rtRecenter();true;'),
  }));

  if (!html) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#000' }}>
        <ActivityIndicator color={colors.text} />
      </View>
    );
  }
  return (
    <WebViewView
      ref={web}
      originWhitelist={['*']}
      // an https address (nothing is fetched from it): browsers give motion sensors to secure pages only
      source={{ html, baseUrl: PANOS_HOST }}
      style={{ flex: 1, backgroundColor: '#000' }}
      javaScriptEnabled
      scrollEnabled={false}
      bounces={false}
      overScrollMode="never"
      setSupportMultipleWindows={false}
      onMessage={(e: WebViewMessageEvent) => {
        try {
          onMessage(JSON.parse(e.nativeEvent.data));
        } catch {}
      }}
    />
  );
});
