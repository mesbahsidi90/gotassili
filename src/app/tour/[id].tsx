import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Pressable, Share, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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
import { useNarration } from '@/narration';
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
  const { t, row, rtl, start } = useI18n();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { addStamp } = usePassport();
  const { isFavorite, toggle } = useFavorites();
  const scenes = tourScenes(site);
  const [sceneIdx, setSceneIdx] = useState(0);
  const scene = scenes[sceneIdx] ?? scenes[0];
  const sceneId = scene.id;
  const pano = useRef<PanoramaHandle>(null);
  const [hot, setHot] = useState(-1);
  const [failed, setFailed] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [picked, setPicked] = useState<{ yaw: number; pitch: number } | null>(null);
  const narration = useNarration(scene.narration ? t(scene.narration) : '', sceneId);

  useEffect(() => {
    addStamp(site.id);
    track(`tour_${site.id}`);
  }, [site.id, addStamp]);

  const openScene = (i: number) => {
    if (i === sceneIdx || i < 0) return;
    setSceneIdx(i);
    setHot(-1);
    setFailed(false);
    setPicked(null);
  };

  // the React Compiler memoizes this itself
  const onMessage = (m: ViewerMessage) => {
    if (m.type === 'hotspot') setHot(m.index);
    else if (m.type === 'go') openScene(scenes.findIndex((x) => x.id === m.to));
    else if (m.type === 'pick') {
      setPicked({ yaw: m.yaw, pitch: m.pitch });
      // Printed in the Expo terminal on the computer too, ready to paste into sites.ts.
      console.log(`[${sceneId}] { yaw: ${m.yaw}, pitch: ${m.pitch} }`);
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
  // about three thumbnails across the screen, as in the strip of a photo app
  const thumbW = Math.min(150, Math.round((width - 32 - 20) / 3.1));

  const share = () => {
    const text = t(S.tour.shareText).replace('{site}', t(site.name));
    Share.share({ message: `${text}\n${PANOS_HOST}` }).catch(() => {});
    track(`share_${site.id}`);
  };
  const close = () => {
    narration.stop();
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.viewerBg }}>
      <Panorama key={scene.id} ref={pano} siteId={scene.id} image={scene.image} hotspots={scene.hotspots} links={placing ? [] : scene.links} onMessage={onMessage} />

      {/* top: back, name and place, and the narration button, over the sky */}
      <View pointerEvents="box-none" style={{ position: 'absolute', top: 0, left: 0, right: 0, paddingTop: insets.top + 10, paddingHorizontal: 16, paddingBottom: 26, backgroundColor: 'rgba(17,12,10,.38)' }}>
        <Row style={{ alignItems: 'flex-start', gap: 12 }}>
          <Pressable accessibilityRole="button" accessibilityLabel={t(S.tour.close)} onPress={close} hitSlop={10} style={{ paddingTop: 4 }}>
            <Icon name={rtl ? 'back' : 'forward'} size={24} color="#fff" />
          </Pressable>
          <View style={[{ flex: 1 }, start]}>
            <Txt variant="title" color="#fff" style={{ fontSize: 20, lineHeight: 28, textShadowColor: 'rgba(0,0,0,.5)', textShadowRadius: 4 }}>
              {t(site.name)}
            </Txt>
            <Txt variant="small" color="rgba(255,255,255,.88)" style={{ textShadowColor: 'rgba(0,0,0,.5)', textShadowRadius: 4 }}>
              {t(scene.name)} · {t(site.place)}
            </Txt>
          </View>
          {scene.narration ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t(narration.speaking ? S.tour.pauseNarration : S.tour.playNarration)}
              onPress={narration.toggle}
              style={({ pressed }) => ({ width: 54, height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.ochreDeep, opacity: pressed ? 0.8 : 1 })}>
              <PlayPause playing={narration.speaking} />
            </Pressable>
          ) : null}
        </Row>
        {__DEV__ ? (
          <Pressable
            accessibilityRole="switch"
            accessibilityState={{ checked: placing }}
            onPress={togglePlacing}
            style={{ alignSelf: 'flex-start', marginTop: 10, borderRadius: 999, paddingHorizontal: 12, height: 32, justifyContent: 'center', backgroundColor: placing ? colors.ochre : 'rgba(17,12,10,.72)' }}>
            <Row style={{ alignItems: 'center', gap: 6 }}>
              <Icon name="hotspot" size={14} color={placing ? colors.ink : colors.text} />
              <Txt variant="tiny" color={placing ? colors.ink : colors.text} style={{ fontSize: 12 }}>
                {t(S.tour.place)}
              </Txt>
            </Row>
          </Pressable>
        ) : null}
        {failed ? (
          <View style={{ marginTop: 12, backgroundColor: colors.viewerCard, borderRadius: 8, padding: 10 }}>
            <Txt variant="small" color={colors.text} style={{ textAlign: 'center' }}>
              {t(scene.image === undefined ? S.tour.sceneOffline : S.tour.failed)}
            </Txt>
          </View>
        ) : null}
      </View>

      {/* bottom: info card or actions, then the scenes */}
      <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingBottom: insets.bottom + 10, paddingTop: 12, gap: 14 }}>
        {placing ? (
          <View style={{ marginHorizontal: 16, backgroundColor: colors.viewerCard, borderRadius: 8, padding: 14, gap: 6, borderWidth: 1, borderColor: colors.ochre }}>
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
          <Row style={{ marginHorizontal: 16, backgroundColor: 'rgba(27,18,14,.92)', borderRadius: 10, padding: 14, gap: 8, alignItems: 'flex-start' }}>
            <View style={[{ flex: 1 }, start]}>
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
          <View style={[row, { alignSelf: 'center', gap: 18 }]}>
            <RoundAction label={t(S.vr.open)} named onPress={() => { narration.stop(); router.push({ pathname: '/vr/[id]', params: { id: site.id, scene: scene.id } }); }}>
              <Icon name="vr" size={24} color={colors.ochreDeep} />
            </RoundAction>
            <RoundAction label={t(liked ? S.tour.unfavorite : S.tour.favorite)} onPress={() => toggle(site.id)}>
              <Heart filled={liked} />
            </RoundAction>
            <RoundAction label={t(S.tour.share)} onPress={share}>
              <Icon name="share" size={22} color={colors.ochreDeep} />
            </RoundAction>
          </View>
        )}

        <View style={{ paddingHorizontal: 16 }}>
          <SideScroll gap={10}>
            {scenes.map((sc, i) => (
              <SceneThumb key={sc.id} scene={sc} site={site} index={i} width={thumbW} active={i === sceneIdx} onPress={() => openScene(i)} />
            ))}
            {next.id !== site.id ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${t(S.tour.nextSite)}: ${t(next.name)}`}
                onPress={() => {
                  narration.stop();
                  router.setParams({ id: next.id });
                }}
                style={({ pressed }) => ({ width: thumbW, height: Math.round(thumbW * 0.82), borderRadius: 10, backgroundColor: colors.sandBtn, padding: 8, justifyContent: 'center', alignItems: 'center', gap: 4, opacity: pressed ? 0.85 : 1 })}>
                <Txt variant="tiny" color={colors.ink}>
                  {t(S.tour.nextSite)}
                </Txt>
                <Txt variant="heading" color={colors.ink} numberOfLines={2} style={{ fontSize: 15, lineHeight: 21, textAlign: 'center' }}>
                  {t(next.name)}
                </Txt>
              </Pressable>
            ) : null}
          </SideScroll>
        </View>
      </View>
    </View>
  );
}

/** A round button; `named` shows its label too, for an icon that does not speak for itself. */
function RoundAction({ label, named, onPress, children }: { label: string; named?: boolean; onPress: () => void; children: ReactNode }) {
  const { row } = useI18n();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => ({ ...row, gap: 8, ...(named ? { paddingHorizontal: 18 } : { width: 56 }), height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFF8EE', opacity: pressed ? 0.8 : 1, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 })}>
      {children}
      {named ? <Txt variant="heading" color={colors.ink} style={{ fontSize: 15 }}>{label}</Txt> : null}
    </Pressable>
  );
}

function Heart({ filled }: { filled: boolean }) {
  return (
    <Svg width={26} height={26} viewBox="0 0 24 24">
      <Path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 7.9 3.6 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.4 0 5.6 3.4 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2z" fill={filled ? colors.ochreDeep : 'none'} stroke={colors.ochreDeep} strokeWidth={1.8} strokeLinejoin="round" />
    </Svg>
  );
}

function PlayPause({ playing }: { playing: boolean }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24">
      {playing ? <Path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="#fff" /> : <Path d="M8 5l11 7-11 7z" fill="#fff" />}
    </Svg>
  );
}

function SceneThumb({ scene, site, index, width, active, onPress }: { scene: TourScene; site: Site; index: number; width: number; active: boolean; onPress: () => void }) {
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
      style={({ pressed }) => ({ width, gap: 4, opacity: pressed ? 0.8 : 1 })}>
      <View style={{ height: Math.round(width * 0.68), borderRadius: 10, overflow: 'hidden', borderWidth: 2.5, borderColor: active ? '#FFF8EE' : 'transparent', backgroundColor: colors.viewerCard, alignItems: 'center', justifyContent: 'center' }}>
        {source ? <Image source={source} contentFit="cover" cachePolicy="disk" transition={200} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} /> : <Txt variant="heading">{index + 1}</Txt>}
      </View>
      <Txt variant="tiny" numberOfLines={1} color={active ? '#fff' : 'rgba(255,255,255,.8)'} style={{ textAlign: 'center', textShadowColor: 'rgba(0,0,0,.6)', textShadowRadius: 3 }}>
        {t(scene.name)}
      </Txt>
    </Pressable>
  );
}
