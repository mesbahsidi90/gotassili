import { router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';

import { VrScreen } from '@/components/vr-screen';
import { useSite } from '@/content';
import { tourScenes } from '@/data/scenes';
import { SITES } from '@/data/sites';
import { track } from '@/stats';

/** A site's 360 tour in a phone headset, on one's own (no guide). */
export default function Vr() {
  const { id, scene } = useLocalSearchParams<{ id: string; scene?: string }>();
  const site = useSite(id) ?? SITES[0];
  const shown = tourScenes(site).find((s) => s.id === scene);
  useEffect(() => track('vr'), []);
  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));
  return <VrScreen site={site} scene={shown} stereo guide={-1} onClose={close} />;
}
