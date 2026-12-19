import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Pressable, Share, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { SideScroll } from '@/components/hub';
import { Icon, Row, Txt } from '@/components/kit';
import { useSite, useSites } from '@/content';
import { PHOTOS, type PhotoKey } from '@/data/photos';
import { tourScenes, type TourScene } from '@/data/scenes';
import { SITES, type Site } from '@/data/sites';
import { S } from '@/data/strings';
import { useI18n } from '@/i18n';
import { useFavorites } from '@/favorites';
import { usePassport } from '@/passport';
import { track } from '@/stats';
import { colors } from '@/theme';
import { Panorama, type PanoramaHandle } from '@/viewer/panorama';
import { PANOS_HOST, thumbUrl } from '@/viewer/remote-panos';
import type { ViewerMessage } from '@/viewer/viewer-html';

export default function Tour() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const site = useSite(id) ?? SITES[0];
  // keyed by site, so moving to the next site starts with fresh state
  return <TourView key={site.id} site={site} />;
}

function TourView({ site }: { site: Site }) {
  const { t, row } = useI18n();
  const { addStamp } = usePassport();
  const { isFavorite, toggle } = useFavorites();
  const scenes = tourScenes(site);
  const [sceneIdx, setSceneIdx] = useState(0);
  const scene = scenes[sceneIdx] ?? scenes[0];
  const sceneId = scene.id;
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

  // the React Compiler memoizes this itself
  const onMessage = (m: ViewerMessage) => {
    if (m.type === 'hotspot') setHot(m.index);
    else if (m.type === 'yaw') setYaw(m.yaw);
    else if (m.type === 'pick') {
      setPicked({ yaw: m.yaw, pitch: m.pitch });
      // Printed in the Expo terminal on the computer too, ready to paste into sites.ts.
      console.log(`[${sceneId}] { yaw: ${m.yaw}, pitch: ${m.pitch}, title: { ar: '', fr: '', en: '' }, text: { ar: '', fr: '', en: '' } },`);
    } else if (m.type === 'error') setFailed(true);
  };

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
  const spot = scene.hotspots[hot];
  const liked = isFavorite(site.id);

  const openScene = (i: number) => {
    if (i === sceneIdx) return;
    setSceneIdx(i);
    setHot(-1);
    setFailed(false);
    setPicked(null);
  };
  const share = () => {
    const text = t(S.tour.shareText).replace('{site}', t(site.name));
    Share.share({ message: `${text}\n${PANOS_HOST}` }).catch(() => {});
    track(`share_${site.id}`);
  };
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
        <Panorama key={scene.id} ref={pano} siteId={scene.id} image={scene.image} hotspots={scene.hotspots} onMessage={onMessage} />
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
        {failed ? (
          <View style={{ position: 'absolute', top: 12, left: 12, right: 12, backgroundColor: colors.viewerCard, borderRadius: 6, padding: 10 }}>
            <Txt variant="small" color={colors.text} style={{ textAlign: 'center' }}>
              {t(scene.image === undefined ? S.tour.sceneOffline : S.tour.failed)}
            </Txt>
          </View>
        ) : (
          <View pointerEvents="none" style={{ position: 'absolute', top: 12, left: 0, right: 0, alignItems: 'center' }}>
            <View style={{ backgroundColor: 'rgba(17,12,10,.72)', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 5 }}>
              <Txt variant="tiny" color={colors.text} style={{ textAlign: 'center', fontSize: 12 }}>
                {t(scene.name)} · {t(S.tour.drag)}
              </Txt>
            </View>
          </View>
        )}
        {!placing ? (
          <View style={[row, { position: 'absolute', bottom: 12, alignSelf: 'center', gap: 12 }]}>
            <RoundAction label={t(S.tour.share)} onPress={share}>
              <Icon name="share" size={20} color={colors.text} />
            </RoundAction>
            <RoundAction label={t(liked ? S.tour.unfavorite : S.tour.favorite)} onPress={() => toggle(site.id)} on={liked}>
              <Heart filled={liked} />
            </RoundAction>
            <RoundAction label={t(S.vr.open)} onPress={() => router.push({ pathname: '/vr/[id]', params: { id: site.id, scene: scene.id } })}>
              <Icon name="vr" size={20} color={colors.text} />
            </RoundAction>
          </View>
        ) : null}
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
          <View style={{ gap: 8 }}>
            <Txt variant="tiny" color={colors.muted}>
              {t(S.tour.scenes)} · {sceneIdx + 1}/{scenes.length}
            </Txt>
            <SideScroll gap={10}>
              {scenes.map((sc, i) => (
                <SceneThumb key={sc.id} scene={sc} site={site} index={i} active={i === sceneIdx} onPress={() => openScene(i)} />
              ))}
              {next.id !== site.id ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${t(S.tour.nextSite)}: ${t(next.name)}`}
                  onPress={() => router.setParams({ id: next.id })}
                  style={({ pressed }) => ({ width: 104, height: 92, borderRadius: 8, backgroundColor: colors.sandBtn, padding: 8, justifyContent: 'center', alignItems: 'center', gap: 4, opacity: pressed ? 0.85 : 1 })}>
                  <Txt variant="tiny" color={colors.ink}>
                    {t(S.tour.nextSite)}
                  </Txt>
                  <Txt variant="heading" color={colors.ink} numberOfLines={2} style={{ fontSize: 14, lineHeight: 20, textAlign: 'center' }}>
                    {t(next.name)}
                  </Txt>
                </Pressable>
              ) : null}
            </SideScroll>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const roundBtn = { width: 44, height: 44, borderRadius: 999, backgroundColor: colors.viewerCard, alignItems: 'center', justifyContent: 'center' } as const;

function RoundAction({ label, onPress, on, children }: { label: string; onPress: () => void; on?: boolean; children: ReactNode }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => ({ width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? 'rgba(224,138,87,.9)' : 'rgba(17,12,10,.72)', opacity: pressed ? 0.75 : 1 })}>
      {children}
    </Pressable>
  );
}

function Heart({ filled }: { filled: boolean }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24">
      <Path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 7.9 3.6 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.4 0 5.6 3.4 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2z" fill={filled ? colors.ink : 'none'} stroke={filled ? colors.ink : colors.text} strokeWidth={1.8} strokeLinejoin="round" />
    </Svg>
  );
}

/** One scene in the strip: the site's photo for the first, the published thumbnail for the others. */
function SceneThumb({ scene, site, index, active, onPress }: { scene: TourScene; site: Site; index: number; active: boolean; onPress: () => void }) {
  const { t } = useI18n();
  const [remote, setRemote] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    thumbUrl(scene.id).then((u) => alive && setRemote(u));
    return () => {
      alive = false;
    };
  }, [scene.id]);
  const local = index === 0 ? PHOTOS[site.id as PhotoKey]?.src : undefined;
  const source = remote ?? local;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      accessibilityLabel={`${t(S.tour.sceneOf)} ${index + 1}: ${t(scene.name)}`}
      onPress={onPress}
      style={({ pressed }) => ({ width: 104, gap: 4, opacity: pressed ? 0.8 : 1 })}>
      <View style={{ height: 64, borderRadius: 8, overflow: 'hidden', borderWidth: 2, borderColor: active ? colors.ochre : 'transparent', backgroundColor: colors.viewerCard, alignItems: 'center', justifyContent: 'center' }}>
        {source ? <Image source={source} contentFit="cover" cachePolicy="disk" transition={200} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} /> : <Txt variant="heading">{index + 1}</Txt>}
      </View>
      <Txt variant="tiny" numberOfLines={1} color={active ? colors.ochre : colors.textSoft} style={{ textAlign: 'center' }}>
        {t(scene.name)}
      </Txt>
    </Pressable>
  );
}
