import * as Speech from 'expo-speech';
import { useEffect, useState } from 'react';

import { useI18n, type Lang } from '@/i18n';

/** Voice language for each app language. */
const VOICE: Record<Lang, string> = { ar: 'ar', fr: 'fr-FR', en: 'en-US' };

/**
 * Commentary of a tour scene, read aloud by the phone's own voice (works offline, no recording yet).
 * Recorded audio can replace it later behind the same play / pause button.
 * `key` changes with the scene: moving on stops the voice.
 */
export function useNarration(text: string, key: string) {
  const { lang } = useI18n();
  // which scene (and language) is being read, so another scene shows as not playing
  const here = `${key}:${lang}`;
  const [playing, setPlaying] = useState<string | null>(null);
  const speaking = playing === here;

  useEffect(() => {
    Speech.stop().catch(() => {});
    return () => {
      Speech.stop().catch(() => {});
    };
  }, [here]);

  const stop = () => {
    setPlaying(null);
    Speech.stop().catch(() => {});
  };

  const toggle = () => {
    if (speaking) return stop();
    if (!text) return;
    setPlaying(here);
    const done = () => setPlaying((p) => (p === here ? null : p));
    Speech.speak(text, { language: VOICE[lang], rate: lang === 'ar' ? 0.95 : 1, onDone: done, onStopped: done, onError: done });
  };

  return { speaking, toggle, stop };
}
