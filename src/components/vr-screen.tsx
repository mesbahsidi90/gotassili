import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { Icon, Txt } from '@/components/kit';
import { tourScenes, type TourScene } from '@/data/scenes';
import type { Site } from '@/data/sites';
import { S } from '@/data/strings';
import { useI18n } from '@/i18n';
import { useAwake } from '@/keep-awake';
import { colors } from '@/theme';
import { useLandscape } from '@/viewer/orientation';
import type { VrMessage } from '@/viewer/vr-html';
import { VrView, type VrHandle } from '@/viewer/vr-view';

type Props = {
  site: Site;
  /** one of the site's scenes; its first scene (the site's own photo) when not given */
  scene?: TourScene;
  /** headset (two images, landscape) or phone held in the hand */
  stereo: boolean;
  /** point the guide is showing, -1 for none */
  guide: number;
  onClose: () => void;
  /** walks to another scene through the arrows; no arrows when not given (the guide leads a live tour) */
  onGo?: (sceneId: string) => void;
  /** the photo of the scene could not be opened */
  onError?: () => void;
  /** small status line over the view (live tours) */
  status?: ReactNode;
};

/** Full-screen 360 view for a phone headset or a hand-held phone, following the guide's point. */
export function VrScreen({ site, scene, stereo, guide, onClose, onGo, onError, status }: Props) {
  const shown = scene ?? tourScenes(site)[0];
  const { t, lang, rtl } = useI18n();
  useLandscape(stereo);
  useAwake();
  const view = useRef<VrHandle>(null);
  const [nosensor, setNosensor] = useState(false);
  // once the visitor tapped Start, later sites (the guide moving on) open without asking again
  const [started, setStarted] = useState(false);
  const guideNow = useRef(guide);

  useEffect(() => {
    guideNow.current = guide;
    view.current?.guide(guide);
  }, [guide]);

  const spots = useMemo(
    () => shown.hotspots.map((h) => ({ yaw: h.yaw, pitch: h.pitch, title: t(h.title), text: t(h.text) })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [shown.id, lang],
  );

  const onMessage = useCallback((m: VrMessage) => {
    if (m.type === 'ready') view.current?.guide(guideNow.current);
    else if (m.type === 'started') setStarted(true);
    else if (m.type === 'nosensor') setNosensor(true);
    else if (m.type === 'go') onGo?.(m.to);
    else if (m.type === 'error') onError?.();
  }, [onGo, onError]);

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <StatusBar hidden />
      <VrView
        key={`${shown.id}-${stereo}`}
        ref={view}
        siteId={shown.id}
        image={shown.image}
        spots={spots}
        links={onGo ? shown.links : []}
        stereo={stereo}
        rtl={rtl}
        guide={guide}
        autostart={started}
        text={{ start: t(S.vr.start), hint: t(stereo ? S.vr.hint : S.vr.hintPhone), guide: t(S.vr.guide) }}
        onMessage={onMessage}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t(S.tour.close)}
        onPress={onClose}
        style={{ position: 'absolute', top: 14, left: 14, width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(17,12,10,.6)', alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="close" size={18} color={colors.text} />
      </Pressable>
      {status || nosensor ? (
        <View pointerEvents="none" style={{ position: 'absolute', top: 18, left: 66, right: 66, alignItems: 'center', gap: 6 }}>
          {status}
          {nosensor ? (
            <View style={{ backgroundColor: 'rgba(17,12,10,.72)', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 4 }}>
              <Txt variant="tiny" color={colors.text} style={{ fontSize: 12 }}>
                {t(S.vr.nosensor)}
              </Txt>
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}
