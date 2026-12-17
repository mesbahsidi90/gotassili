import { Asset } from 'expo-asset';
import { File } from 'expo-file-system';
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState, type ComponentType, type Ref } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { WebView, type WebViewMessageEvent, type WebViewProps } from 'react-native-webview';
import type { Hotspot } from '@/data/sites';
import { colors } from '@/theme';

import { cachedPano, syncPano } from './remote-panos';
import { buildViewerHtml, type ViewerMessage } from './viewer-html';

// react-native-webview's class typings don't line up with React 19.3's JSX types yet.
const WebViewView = WebView as unknown as ComponentType<WebViewProps & { ref?: Ref<WebView> }>;

export type PanoramaHandle = { turn: (degrees: number) => void; mark: (index: number) => void; pick: (on: boolean) => void };

type Props = { siteId: string; image: number; hotspots: Hotspot[]; onMessage: (m: ViewerMessage) => void };

/**
 * 360° viewer for Android/iOS: Pannellum inside a WebView, image passed inline (works offline).
 * Uses the real photo from Firebase Hosting once it is on the phone (see remote-panos.ts),
 * otherwise the photo bundled in the app.
 */
export const Panorama = forwardRef<PanoramaHandle, Props>(function Panorama({ siteId, image, hotspots, onMessage }, ref) {
  const web = useRef<WebView>(null);
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    setSrc(null);
    const show = async (uri: string) => {
      const base64 = await new File(uri).base64();
      const mime = /\.png$/i.test(uri) ? 'image/png' : 'image/jpeg';
      if (alive) setSrc(`data:${mime};base64,${base64}`);
    };
    const bundled = async () => {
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
          onMessage({ type: 'error', message: String(e) });
        }
      }
    })();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [siteId, image]);

  const html = useMemo(() => (src ? buildViewerHtml(src, hotspots, 'native') : null), [src, hotspots]);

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
