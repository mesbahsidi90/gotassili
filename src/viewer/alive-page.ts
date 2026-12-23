import { IBMPlexSansArabic_600SemiBold } from '@expo-google-fonts/ibm-plex-sans-arabic';
import { ReemKufi_700Bold } from '@expo-google-fonts/reem-kufi';
import { useEffect, useState } from 'react';

import { PHOTOS } from '@/data/photos';
import type { Lang } from '@/i18n';

import { assetSrc } from './asset-src';

/** The rock engravings that wake up, by site, with the narrator's lines in each language (see scripts/bundle-alive.mjs). */
const VOICES: Record<string, Record<Lang, number[]>> = {
  vache: {
    ar: [
      require('@/assets/alive/vache-ar-0.mp3'),
      require('@/assets/alive/vache-ar-1.mp3'),
      require('@/assets/alive/vache-ar-2.mp3'),
      require('@/assets/alive/vache-ar-3.mp3'),
      require('@/assets/alive/vache-ar-4.mp3'),
      require('@/assets/alive/vache-ar-5.mp3'),
    ],
    fr: [
      require('@/assets/alive/vache-fr-0.mp3'),
      require('@/assets/alive/vache-fr-1.mp3'),
      require('@/assets/alive/vache-fr-2.mp3'),
      require('@/assets/alive/vache-fr-3.mp3'),
      require('@/assets/alive/vache-fr-4.mp3'),
      require('@/assets/alive/vache-fr-5.mp3'),
    ],
    en: [
      require('@/assets/alive/vache-en-0.mp3'),
      require('@/assets/alive/vache-en-1.mp3'),
      require('@/assets/alive/vache-en-2.mp3'),
      require('@/assets/alive/vache-en-3.mp3'),
      require('@/assets/alive/vache-en-4.mp3'),
      require('@/assets/alive/vache-en-5.mp3'),
    ],
  },
};

export const isAlive = (siteId: string) => Object.hasOwn(VOICES, siteId);

export type AliveMessage = 'ready' | 'error';
export type AliveProps = { lang: Lang; onMessage: (m: AliveMessage) => void };

/** The scene's page with everything it needs, or null while it is put together. */
export function useAlivePage(lang: Lang, onError: () => void) {
  const [page, setPage] = useState<{ lang: Lang; html: string } | null>(null);
  useEffect(() => {
    let alive = true;
    (async () => {
      const { ALIVE_HTML } = await import('./alive-html');
      const [photo, logo, text, title, ...voice] = await Promise.all([
        assetSrc(PHOTOS.vache.src, 'image/jpeg'),
        assetSrc(require('@/assets/brand/go-tassili-on-dark.png'), 'image/png'),
        assetSrc(IBMPlexSansArabic_600SemiBold as unknown as number, 'font/ttf'),
        assetSrc(ReemKufi_700Bold as unknown as number, 'font/ttf'),
        ...VOICES.vache[lang].map((v) => assetSrc(v, 'audio/mpeg')),
      ]);
      const head = `<style>
@font-face{font-family:"IBM Plex Sans Arabic";font-weight:600;src:url("${text}")}
@font-face{font-family:"Reem Kufi";font-weight:700;src:url("${title}")}
body{padding:0 16px 12px}.lang{display:none}main{width:min(100%,calc((100vh - 130px)*.675),520px);min-width:0}canvas{aspect-ratio:27/40}
</style><script>window.ALIVE=${JSON.stringify({ lang, photo, logo, voice })}</script>`;
      if (alive) setPage({ lang, html: ALIVE_HTML.replace('<!--APP-->', () => head) });
    })().catch(() => alive && onError());
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);
  return page?.lang === lang ? page.html : null;
}
