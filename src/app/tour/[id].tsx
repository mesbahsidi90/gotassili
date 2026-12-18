import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { Icon, Row, Txt } from '@/components/kit';
import { useSite, useSites } from '@/content';
import { SITES, type Site } from '@/data/sites';
import { S } from '@/data/strings';
import { useI18n } from '@/i18n';
import { usePassport } from '@/passport';
import { track } from '@/stats';
import { colors } from '@/theme';
import { Panorama, type PanoramaHandle } from '@/viewer/panorama';
import type { ViewerMessage } from '@/viewer/viewer-html';

export default function Tour() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const site = useSite(id) ?? SITES[0];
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
  const [placing, setPlacing] = useState(false);
  const [picked, setPicked] = useState<{ yaw: number; pitch: number } | null>(null);

  useEffect(() => {
    addStamp(site.id);
    track(`tour_${site.id}`);
  }, [site.id, addStamp]);

  const onMessage = useCallback((m: ViewerMessage) => {
    if (m.type === 'hotspot') setHot(m.index);
    else if (m.type === 'yaw') setYaw(m.yaw);
    else if (m.type === 'pick') {
      setPicked({ yaw: m.yaw, pitch: m.pitch });
      // Printed in the Expo terminal on the computer too, ready to paste into sites.ts.
      console.log(`[${site.id}] { yaw: ${m.yaw}, pitch: ${m.pitch}, title: { ar: '', fr: '', en: '' }, text: { ar: '', fr: '', en: '' } },`);
    } else if (m.type === 'error') setFailed(true);
  }, [site.id]);

  const togglePlacing = () => {
    const on = !placing;
    setPlacing(on);
    setPicked(null);
    setHot(-1);
    pano.current?.pick(on);
  };

  const sites = useSites();
  const idx = sites.findIndex((s) => s.id === site.id);
  const next = sites[(idx + 1) % sites.length] ?? site;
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
        <Panorama key={site.id} ref={pano} siteId={site.id} image={site.pano} hotspots={site.hotspots} onMessage={onMessage} />
        {__DEV__ ? (
          <Pressable
            accessibilityRole="switch"
            accessibilityState={{ checked: placing }}
            onPress={togglePlacing}
            style={{ position: 'absolute', top: 10, left: 10, borderRadius: 999, paddingHorizontal: 12, height: 36, justifyContent: 'center', backgroundColor: placing ? colors.ochre : 'rgba(17,12,10,.72)' }}>
            <Row style={{ alignItems: 'center', gap: 6 }}>
              <Icon name="hotspot" size={16} color={placing ? colors.ink : colors.text} />
              <Txt variant="tiny" color={placing ? colors.ink : colors.text} style={{ fontSize: 12 }}>
                {t(S.tour.place)}
              </Txt>
            </Row>
          </Pressable>
        ) : null}
        {!placing ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/vr/[id]', params: { id: site.id } })}
            style={{ position: 'absolute', top: 10, right: 10, borderRadius: 999, paddingHorizontal: 12, height: 36, justifyContent: 'center', backgroundColor: 'rgba(17,12,10,.72)' }}>
            <Row style={{ alignItems: 'center', gap: 6 }}>
              <Icon name="vr" size={18} color={colors.text} />
              <Txt variant="tiny" color={colors.text} style={{ fontSize: 12 }}>
                {t(S.vr.open)}
              </Txt>
            </Row>
          </Pressable>
        ) : null}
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
        {placing ? (
          <View style={{ backgroundColor: colors.viewerCard, borderRadius: 6, padding: 14, gap: 6, borderWidth: 1, borderColor: colors.ochre }}>
            {picked ? (
              <>
                {/* selectable: long-press to copy on the phone */}
                <Txt selectable variant="heading" color={colors.ochre} style={{ fontSize: 15, textAlign: 'left', writingDirection: 'ltr' }}>
                  {`{ yaw: ${picked.yaw}, pitch: ${picked.pitch} }`}
                </Txt>
                <Txt variant="small">{t(S.tour.placeCopy)}</Txt>
              </>
            ) : (
              <Txt variant="small" color={colors.textSoft}>
                {t(S.tour.placeHint)}
              </Txt>
            )}
          </View>
        ) : spot ? (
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
