import { useEffect, useMemo, useRef, type ComponentType, type Ref } from 'react';
import { WebView, type WebViewMessageEvent, type WebViewProps } from 'react-native-webview';

import { useAwake } from '@/keep-awake';

const WebViewView = WebView as unknown as ComponentType<WebViewProps & { ref?: Ref<WebView> }>;

/** `time`: seconds played, sent a few times a second. `muted`: the browser only allowed it without sound. */
export type FilmMessage = { type: 'time'; time: number; duration: number } | { type: 'end' } | { type: 'error' } | { type: 'muted' };
export type FilmProps = { src: string; paused: boolean; muted: boolean; onMessage: (m: FilmMessage) => void };

/** A film without controls (the story screen has its own), in a WebView so no extra native module is needed. */
export function FilmView({ src, paused, muted, onMessage }: FilmProps) {
  useAwake();
  const web = useRef<WebView>(null);
  const html = useMemo(
    () => `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
<style>html,body{margin:0;height:100%;background:transparent;overflow:hidden}video{width:100%;height:100%;object-fit:contain;opacity:0;transition:opacity .4s}</style>
<video id="v" playsinline preload="auto" src=${JSON.stringify(src)}></video>
<script>
var v=document.getElementById('v'),want=true,send=function(m){window.ReactNativeWebView.postMessage(JSON.stringify(m))};
function go(){want=true;var p=v.play();if(p)p.catch(function(e){if(want&&e.name==='NotAllowedError'&&!v.muted){v.muted=true;send({type:'muted'});v.play().catch(function(){})}})}
function hold(){want=false;v.pause()}
v.addEventListener('playing',function(){v.style.opacity=1});
v.addEventListener('timeupdate',function(){send({type:'time',time:v.currentTime,duration:v.duration||0})});
v.addEventListener('ended',function(){send({type:'end'})});
v.addEventListener('error',function(){send({type:'error'})});
go();
</script>`,
    [src],
  );
  // before the page has loaded these do nothing, and it starts playing by itself
  useEffect(() => web.current?.injectJavaScript(`window.go&&${paused ? 'hold' : 'go'}();true;`), [paused]);
  useEffect(() => web.current?.injectJavaScript(`window.go&&(v.muted=${muted});true;`), [muted]);

  return (
    <WebViewView
      ref={web}
      originWhitelist={['*']}
      source={{ html, baseUrl: src }}
      style={{ flex: 1, backgroundColor: 'transparent' }}
      javaScriptEnabled
      allowsInlineMediaPlayback
      mediaPlaybackRequiresUserAction={false}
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
}
