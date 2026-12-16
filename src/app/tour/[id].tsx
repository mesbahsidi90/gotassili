import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { Icon, Row, Txt } from '@/components/kit';
import { getSite, SITES, type Site } from '@/data/sites';
import { S } from '@/data/strings';
import { useI18n } from '@/i18n';
import { usePassport } from '@/passport';
import { colors } from '@/theme';
import { Panorama, type PanoramaHandle } from '@/viewer/panorama';
import type { ViewerMessage } from '@/viewer/viewer-html';

export default function Tour() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const site = getSite(id) ?? SITES[0];
  // keyed by site, so moving to the next site starts with fresh state
  return <TourView key={site.id} site={site} />;
}

function TourView({ site }: { site: Site }) {
  const { t } = useI18n();
  const { addStamp } = usePassport();
  const pano = useRef<PanoramaHandle>(null);
  const [hot, setHot] = useState(-1);
  const [yaw, setYaw] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    addStamp(site.id);
  }, [site.id, addStamp]);

  const onMessage = useCallback((m: ViewerMessage) => {
    if (m.type === 'hotspot') setHot(m.index);
    else if (m.type === 'yaw') setYaw(m.yaw);
    else if (m.type === 'error') setFailed(true);
  }, []);

  const idx = SITES.indexOf(site);
  const next = SITES[(idx + 1) % SITES.length];
  const spot = site.hotspots[hot];
  const heading = ((yaw % 360) + 360) % 360;

  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.viewerBg }}>
      <Row style={{ alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 10 }}>
        <Pressable accessibilityRole="button" accessibilityLabel={t(S.tour.close)} onPress={close} style={roundBtn}>
          <Icon name="close" size={20} color={colors.text} />
        </Pressable>
        <View style={{ alignItems: 'center', flex: 1 }}>
          <Txt variant="title" style={{ fontSize: 18, lineHeight: 26, textAlign: 'center' }}>
            {t(site.name)}
          </Txt>
          <Txt variant="tiny" style={{ textAlign: 'center' }}>
            {t(S.tour.tour360)} · {t(site.place)}
          </Txt>
        </View>
        <View accessibilityLabel={`${t(S.tour.heading)} ${heading}°`} style={[roundBtn, { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colors.line }]}>
          <View style={{ transform: [{ rotate: `${-heading}deg` }] }}>
            <Svg width={28} height={28} viewBox="0 0 30 30">
              <Path d="M15 3 L19 15 L15 13 L11 15Z" fill={colors.ochre} />
              <Path d="M15 27 L11 15 L15 17 L19 15Z" fill={colors.muted} />
            </Svg>
          </View>
        </View>
      </Row>

      <View style={{ flex: 1 }}>
        <Panorama key={site.id} ref={pano} image={site.pano} hotspots={site.hotspots} onMessage={onMessage} />
        {failed ? (
          <View style={{ position: 'absolute', top: 12, left: 12, right: 12, backgroundColor: colors.viewerCard, borderRadius: 6, padding: 10 }}>
            <Txt variant="small" color={colors.text} style={{ textAlign: 'center' }}>
              {t(S.tour.failed)}
            </Txt>
          </View>
        ) : (
          <View pointerEvents="none" style={{ position: 'absolute', bottom: 12, left: 0, right: 0, alignItems: 'center' }}>
            <View style={{ backgroundColor: 'rgba(17,12,10,.72)', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 5 }}>
              <Txt variant="tiny" color={colors.text} style={{ textAlign: 'center', fontSize: 12 }}>
                {t(S.tour.drag)} · {'⁦'}
                {heading}°{'⁩'}
              </Txt>
            </View>
          </View>
        )}
      </View>

      <View style={{ padding: 16, gap: 10, minHeight: 96 }}>
        {spot ? (
          <Row style={{ backgroundColor: colors.viewerCard, borderRadius: 6, padding: 14, gap: 8, alignItems: 'flex-start' }}>
            <View style={{ flex: 1 }}>
              <Txt variant="heading" style={{ fontSize: 15 }}>
                {t(spot.title)}
              </Txt>
              <Txt variant="small" color={colors.textSoft}>
                {t(spot.text)}
              </Txt>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t(S.tour.closeInfo)}
              onPress={() => {
                setHot(-1);
                pano.current?.mark(-1);
              }}
              style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center', margin: -8 }}>
              <Icon name="close" size={16} color={colors.muted} />
            </Pressable>
          </Row>
        ) : (
          // Turn buttons sit at their real-world side (left turns left) whatever the language.
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Pressable accessibilityRole="button" accessibilityLabel={t(S.tour.turnLeft)} onPress={() => pano.current?.turn(-45)} style={squareBtn}>
              <Icon name="forward" size={20} color={colors.text} />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.setParams({ id: next.id })}
              style={({ pressed }) => [squareBtn, { flex: 1, width: undefined, backgroundColor: colors.sandBtn, opacity: pressed ? 0.85 : 1 }]}>
              <Txt variant="button" style={{ fontSize: 14, textAlign: 'center' }}>
                {t(S.tour.next)} {t(next.name)}
              </Txt>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel={t(S.tour.turnRight)} onPress={() => pano.current?.turn(45)} style={squareBtn}>
              <Icon name="back" size={20} color={colors.text} />
            </Pressable>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const roundBtn = { width: 44, height: 44, borderRadius: 999, backgroundColor: colors.viewerCard, alignItems: 'center', justifyContent: 'center' } as const;
const squareBtn = { width: 54, height: 54, borderRadius: 4, backgroundColor: colors.viewerCard, alignItems: 'center', justifyContent: 'center' } as const;
