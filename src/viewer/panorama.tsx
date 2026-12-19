import { forwardRef, useImperativeHandle, useMemo, useRef, type ComponentType, type Ref } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { WebView, type WebViewMessageEvent, type WebViewProps } from 'react-native-webview';
import type { Hotspot, SceneLink } from '@/data/sites';
import { colors } from '@/theme';

import { usePanoSrc } from './pano-src';
import { buildViewerHtml, type ViewerMessage } from './viewer-html';

// react-native-webview's class typings don't line up with React 19.3's JSX types yet.
const WebViewView = WebView as unknown as ComponentType<WebViewProps & { ref?: Ref<WebView> }>;

export type PanoramaHandle = { turn: (degrees: number) => void; mark: (index: number) => void; pick: (on: boolean) => void };

type Props = { siteId: string; image?: number; hotspots: Hotspot[]; links?: SceneLink[]; onMessage: (m: ViewerMessage) => void };

/**
 * 360° viewer for Android/iOS: Pannellum inside a WebView, image passed inline (works offline).
 */
export const Panorama = forwardRef<PanoramaHandle, Props>(function Panorama({ siteId, image, hotspots, links, onMessage }, ref) {
  const web = useRef<WebView>(null);
  const src = usePanoSrc(siteId, image, (message) => onMessage({ type: 'error', message }));

  const html = useMemo(() => (src ? buildViewerHtml(src, hotspots, 'native', links) : null), [src, hotspots, links]);

  useImperativeHandle(ref, () => ({
    turn: (d) => web.current?.injectJavaScript(`window.rtTurn&&window.rtTurn(${Number(d)});true;`),
    mark: (i) => web.current?.injectJavaScript(`window.rtMark&&window.rtMark(${Number(i)});true;`),
    pick: (on) => web.current?.injectJavaScript(`window.rtPick&&window.rtPick(${on ? 1 : 0});true;`),
  }));

  if (!html) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.viewerBg }}>
        <ActivityIndicator color={colors.text} />
      </View>
    );
  }

  return (
    <WebViewView
      ref={web}
      originWhitelist={['*']}
      source={{ html }}
      style={{ flex: 1, backgroundColor: colors.viewerBg }}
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
