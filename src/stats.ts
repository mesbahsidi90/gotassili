import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

import { increment } from '@/data/firestore';
import type { Lang } from '@/i18n';

/**
 * Anonymous usage counters shown in the admin dashboard: no id, no personal data, just
 * "+1" on a per-day counter (stats/{yyyy-mm-dd}). Failures (offline) are ignored.
 * Development builds don't count, unless EXPO_PUBLIC_STATS_IN_DEV=1.
 */
const enabled = !__DEV__ || process.env.EXPO_PUBLIC_STATS_IN_DEV === '1';
const KEY = 'rouh-tassili/stats/v1';
const today = () => new Date().toISOString().slice(0, 10);

export function track(key: string) {
  if (!enabled) return;
  increment(today(), key).catch(() => {});
}

const seenAgencies = new Set<string>();

/**
 * Monthly figures an agency sees in its dashboard (agencyStats/{id}): v = its trips or card
 * shown (once per agency per app start), c = call / WhatsApp, r = booking request sent.
 */
export function trackAgency(agencyId: string, kind: 'v' | 'c' | 'r') {
  if (!enabled || !agencyId) return;
  if (kind === 'v') {
    if (seenAgencies.has(agencyId)) return;
    seenAgencies.add(agencyId);
  }
  const key = `${kind}_${today().slice(0, 7).replace('-', '_')}`;
  increment(today(), key, `agencyStats/${agencyId}`).catch(() => {});
}

/** Once per app start: opens, plus once per day: device, language, platform; once ever: new install. */
export async function trackAppStart(lang: Lang) {
  if (!enabled) return;
  track('open');
  try {
    const raw = await AsyncStorage.getItem(KEY);
    const saved: { lastDay?: string } | null = raw ? JSON.parse(raw) : null;
    if (!saved) track('new');
    if (saved?.lastDay !== today()) {
      track('device');
      track(`lang_${lang}`);
      track(`platform_${Platform.OS === 'ios' || Platform.OS === 'android' ? Platform.OS : 'web'}`);
      await AsyncStorage.setItem(KEY, JSON.stringify({ lastDay: today() }));
    }
  } catch {}
}
