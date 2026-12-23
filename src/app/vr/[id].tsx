import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { Txt } from '@/components/kit';
import { VrScreen } from '@/components/vr-screen';
import { useSite } from '@/content';
import { tourScenes } from '@/data/scenes';
import { SITES } from '@/data/sites';
import { S } from '@/data/strings';
import { useI18n } from '@/i18n';
import { track } from '@/stats';
import { colors } from '@/theme';

/** A site's 360 tour in a phone headset, on one's own (no guide): the arrows lead from scene to scene. */
export default function Vr() {
  const { id, scene } = useLocalSearchParams<{ id: string; scene?: string }>();
  const { t } = useI18n();
  const site = useSite(id) ?? SITES[0];
  const scenes = tourScenes(site);
  const [pos, setPos] = useState<{ now?: string; before?: string; missing: string[] }>({ now: scene, missing: [] });
  const found = scenes.find((s) => s.id === pos.now) ?? scenes[0];
  const shown = { ...found, links: found.links.filter((l) => !pos.missing.includes(l.to)) };
  useEffect(() => track('vr'), []);

  const now = found.id;
  const go = (to: string) => setPos((p) => ({ ...p, now: to, before: now }));
  // a scene whose photo is not on the phone and cannot be downloaded: back to the one before, without its arrow
  const back = () => setPos((p) => ({ now: p.before ?? p.now, missing: [...p.missing, now] }));
  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const status = pos.missing.length ? (
    <View style={{ backgroundColor: 'rgba(17,12,10,.72)', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 4 }}>
      <Txt variant="tiny" color={colors.text} style={{ fontSize: 12 }}>
        {t(S.tour.sceneOffline)}
      </Txt>
    </View>
  ) : null;
  return <VrScreen site={site} scene={shown} stereo guide={-1} onClose={close} onGo={go} onError={back} status={status} />;
}
