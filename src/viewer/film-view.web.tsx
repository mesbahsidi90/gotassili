import { useEffect, useRef } from 'react';

import { useAwake } from '@/keep-awake';

import type { FilmProps } from './film-view';

/** Web: the same film in a plain video element. */
export function FilmView({ src, paused, muted, onMessage }: FilmProps) {
  useAwake();
  const el = useRef<HTMLVideoElement | null>(null);
  const tell = useRef(onMessage);
  useEffect(() => {
    tell.current = onMessage;
  });

  useEffect(() => {
    const v = el.current;
    if (!v) return;
    if (paused) return v.pause();
    v.play().catch((e: Error) => {
      if (e.name !== 'NotAllowedError' || v.muted) return;
      v.muted = true; // the browser refuses sound until the visitor touches the page
      tell.current({ type: 'muted' });
      v.play().catch(() => {});
    });
  }, [src, paused]);
  useEffect(() => {
    if (el.current) el.current.muted = muted;
  }, [muted]);

  return (
    <video
      ref={el}
      src={src}
      playsInline
      preload="auto"
      onTimeUpdate={(e) => onMessage({ type: 'time', time: e.currentTarget.currentTime, duration: e.currentTarget.duration || 0 })}
      onEnded={() => onMessage({ type: 'end' })}
      onError={() => onMessage({ type: 'error' })}
      style={{ width: '100%', height: '100%', objectFit: 'contain' }}
    />
  );
}
