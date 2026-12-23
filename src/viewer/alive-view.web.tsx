import { useEffect, useRef } from 'react';

import { useAlivePage, type AliveProps } from './alive-page';

/** Web: the same page in an iframe. */
export function AliveView({ lang, onMessage }: AliveProps) {
  const frame = useRef<HTMLIFrameElement | null>(null);
  const html = useAlivePage(lang, () => onMessage('error'));

  useEffect(() => {
    const handler = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow) return;
      try {
        const m = JSON.parse(String(e.data));
        if (m.source === 'alive') onMessage(m.type);
      } catch {}
    };
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, [onMessage]);

  if (!html) return null;
  return <iframe ref={frame} srcDoc={html} title="GoTassili" allow="autoplay" style={{ border: 0, width: '100%', height: '100%' }} />;
}
