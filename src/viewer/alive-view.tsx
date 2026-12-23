import { useEffect, useRef, type ComponentType, type Ref } from 'react';
import { AppState } from 'react-native';
import { WebView, type WebViewMessageEvent, type WebViewProps } from 'react-native-webview';

import { colors } from '@/theme';

import { useAlivePage, type AliveProps } from './alive-page';

const WebViewView = WebView as unknown as ComponentType<WebViewProps & { ref?: Ref<WebView> }>;

/** A rock engraving that wakes up, with its narrator, in a WebView; everything is in the app, so it works offline. */
export function AliveView({ lang, onMessage }: AliveProps) {
  const web = useRef<WebView>(null);
  const html = useAlivePage(lang, () => onMessage('error'));

  // a WebView goes on talking when the visitor leaves the app
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s !== 'active') web.current?.injectJavaScript('window.aliveHalt&&window.aliveHalt();true;');
    });
    return () => sub.remove();
  }, []);

  if (!html) return null;
  return (
    <WebViewView
      ref={web}
      originWhitelist={['*']}
      source={{ html }}
      style={{ flex: 1, backgroundColor: colors.bg }}
      javaScriptEnabled
      mediaPlaybackRequiresUserAction={false}
      scrollEnabled={false}
      bounces={false}
      overScrollMode="never"
      textZoom={100}
      setSupportMultipleWindows={false}
      onMessage={(e: WebViewMessageEvent) => {
        try {
          onMessage(JSON.parse(e.nativeEvent.data).type);
        } catch {}
      }}
    />
  );
}
