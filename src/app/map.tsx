import { Image } from 'expo-image';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import { BackButton } from '@/components/back-button';
import { Button, card, Icon, PageHeader, Row, Txt } from '@/components/kit';
import { useSites } from '@/content';
import { bearing, compass, distanceKm, DJANET, MAP, SITE_GEO, toMap, type LatLon } from '@/data/geo';
import { S } from '@/data/strings';
import { useI18n } from '@/i18n';
import { colors, fonts } from '@/theme';

const MAX_ZOOM = 8;
type Fix = { state: 'off' } | { state: 'looking' } | { state: 'denied' } | { state: 'failed' } | { state: 'on'; at: LatLon };

/**
 * Offline satellite map of Djanet and the plateau: pinch and drag, tap a pin, and "Where am I?"
 * shows the phone's GPS position (GPS works without network). The position never leaves the phone.
 */
export default function MapScreen() {
  const { t, start } = useI18n();
  const sites = useSites();
  const { height: screenH } = useWindowDimensions();
  const placed = useMemo(() => sites.filter((s) => SITE_GEO[s.id]), [sites]);
  const [selId, setSelId] = useState(placed[0]?.id ?? '');
  const sel = placed.find((s) => s.id === selId);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [fix, setFix] = useState<Fix>({ state: 'off' });
  const watch = useRef<Location.LocationSubscription | null>(null);

  // the image covers the frame at zoom 1
  const base = box.w ? Math.max(box.w / MAP.width, box.h / MAP.height) : 0;
  const bw = MAP.width * base;
  const bh = MAP.height * base;

  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const savedX = useSharedValue(0);
  const savedY = useSharedValue(0);

  const clamp = (v: number, s: number, frame: number, size: number) => {
    'worklet';
    const lim = Math.max(0, (size * s - frame) / 2);
    return Math.min(lim, Math.max(-lim, v));
  };

  const pan = Gesture.Pan()
    .onStart(() => {
      savedX.set(tx.get());
      savedY.set(ty.get());
    })
    .onUpdate((e) => {
      tx.set(clamp(savedX.get() + e.translationX, scale.get(), box.w, bw));
      ty.set(clamp(savedY.get() + e.translationY, scale.get(), box.h, bh));
    });
  const pinch = Gesture.Pinch()
    .onStart(() => {
      savedScale.set(scale.get());
    })
    .onUpdate((e) => {
      const s = Math.min(MAX_ZOOM, Math.max(1, savedScale.get() * e.scale));
      scale.set(s);
      tx.set(clamp(tx.get(), s, box.w, bw));
      ty.set(clamp(ty.get(), s, box.h, bh));
    });
  const gestures = Gesture.Simultaneous(pan, pinch);

  const layer = useAnimatedStyle(() => ({ transform: [{ translateX: tx.get() }, { translateY: ty.get() }, { scale: scale.get() }] }));

  /** Puts a map point (image pixels) in the middle of the frame. */
  const centerOn = (p: { x: number; y: number }, zoom?: number) => {
    const s = Math.min(MAX_ZOOM, Math.max(1, zoom ?? scale.get()));
    scale.set(withTiming(s));
    tx.set(withTiming(clamp(-(p.x * base - bw / 2) * s, s, box.w, bw)));
    ty.set(withTiming(clamp(-(p.y * base - bh / 2) * s, s, box.h, bh)));
  };
  const zoomBy = (f: number) => {
    const now = scale.get();
    const s = Math.min(MAX_ZOOM, Math.max(1, now * f));
    scale.set(withTiming(s));
    tx.set(withTiming(clamp((tx.get() * s) / now, s, box.w, bw)));
    ty.set(withTiming(clamp((ty.get() * s) / now, s, box.h, bh)));
  };

  // start on Djanet and the nearby plateau
  const started = useRef(false);
  useEffect(() => {
    if (!base || started.current) return;
    started.current = true;
    const d = toMap(DJANET);
    centerOn({ x: d.x + 200, y: d.y - 100 }, 2.2);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [base]);

  useEffect(() => () => watch.current?.remove(), []);

  const locate = async () => {
    if (fix.state === 'on') return centerOn(toMap(fix.at), Math.max(scale.get(), 3));
    setFix({ state: 'looking' });
    try {
      const perm = await Location.requestForegroundPermissionsAsync();
      if (!perm.granted) return setFix({ state: 'denied' });
      let first = true;
      watch.current?.remove();
      watch.current = await Location.watchPositionAsync({ accuracy: Location.Accuracy.High, distanceInterval: 15, timeInterval: 5000 }, (p) => {
        const at = { lat: p.coords.latitude, lon: p.coords.longitude };
        setFix({ state: 'on', at });
        if (first) {
          first = false;
          const m = toMap(at);
          if (m.inside) centerOn(m, Math.max(scale.get(), 3));
        }
      });
    } catch {
      setFix({ state: 'failed' });
    }
  };

  const me = fix.state === 'on' ? fix.at : null;
  const meOnMap = me ? toMap(me) : null;
  const from = me ?? DJANET;
  const list = placed
    .map((s) => ({ s, km: distanceKm(from, SITE_GEO[s.id]), dir: compass(bearing(from, SITE_GEO[s.id])) }))
    .sort((a, b) => a.km - b.km);
  const fmtKm = (km: number) => (km < 10 ? km.toFixed(1) : String(Math.round(km)));
  const note =
    fix.state === 'looking' ? S.map.locating : fix.state === 'denied' ? S.map.denied : fix.state === 'failed' ? S.map.noFix : meOnMap && !meOnMap.inside ? S.map.outside : null;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ height: 56 }}>
        <BackButton style={{ position: 'absolute', top: 6 }} />
      </View>
      <ScrollView contentContainerStyle={{ padding: 22, paddingTop: 4, gap: 14, paddingBottom: 28 }}>
        <PageHeader eyebrow={t(S.map.offlineNote)} title={t(S.map.title)} />

        <GestureHandlerRootView
          onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
          style={{ height: Math.min(520, Math.max(360, screenH * 0.55)), borderRadius: 6, overflow: 'hidden', backgroundColor: '#3A2A20', marginHorizontal: -8 }}>
          {base ? (
            <GestureDetector gesture={gestures}>
              <View style={{ flex: 1 }}>
                <Animated.View style={[{ position: 'absolute', width: bw, height: bh, left: (box.w - bw) / 2, top: (box.h - bh) / 2 }, layer]}>
                  <Image source={MAP.src} style={{ width: bw, height: bh }} contentFit="fill" />
                  <Marker at={toMap(DJANET)} base={base} scale={scale}>
                    <Row style={{ alignItems: 'center', gap: 4 }}>
                      <View style={{ width: 10, height: 10, borderRadius: 2, backgroundColor: '#fff', borderWidth: 1, borderColor: colors.ink }} />
                      <Txt style={{ fontFamily: fonts.bodyBold, fontSize: 12, lineHeight: 16, color: '#fff', textShadowColor: '#000', textShadowRadius: 3 }}>{t(S.map.djanet)}</Txt>
                    </Row>
                  </Marker>
                  {placed.map((s) => {
                    const on = s.id === selId;
                    return (
                      <Marker key={s.id} at={toMap(SITE_GEO[s.id])} base={base} scale={scale} pin>
                        <Pressable accessibilityRole="button" accessibilityLabel={t(s.name)} hitSlop={10} onPress={() => setSelId(s.id)} style={{ alignItems: 'center' }}>
                          <Txt numberOfLines={1} style={{ fontFamily: fonts.bodyBold, fontSize: 11, lineHeight: 15, color: '#fff', textShadowColor: '#000', textShadowRadius: 3 }}>
                            {t(s.name)}
                          </Txt>
                          <Svg width={on ? 36 : 28} height={on ? 36 : 28} viewBox="0 0 24 24">
                            <Path d="M12 22s7-6.5 7-12a7 7 0 10-14 0c0 5.5 7 12 7 12z" fill={on ? colors.ochre : colors.sandBtn} stroke={colors.ink} strokeWidth={1.2} />
                            <Circle cx="12" cy="10" r="2.6" fill={colors.ink} />
                          </Svg>
                        </Pressable>
                      </Marker>
                    );
                  })}
                  {meOnMap?.inside ? (
                    <Marker at={meOnMap} base={base} scale={scale}>
                      <View accessibilityLabel={t(S.map.you)} style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: 'rgba(66,133,244,.3)', alignItems: 'center', justifyContent: 'center' }}>
                        <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: '#4285F4', borderWidth: 2, borderColor: '#fff' }} />
                      </View>
                    </Marker>
                  ) : null}
                </Animated.View>
              </View>
            </GestureDetector>
          ) : null}
          <View style={{ position: 'absolute', top: 10, right: 10, gap: 8 }}>
            <MapButton label="+" a11y={t(S.map.zoomIn)} onPress={() => zoomBy(1.8)} />
            <MapButton label="−" a11y={t(S.map.zoomOut)} onPress={() => zoomBy(1 / 1.8)} />
          </View>
          <Txt numberOfLines={2} style={{ position: 'absolute', bottom: 3, left: 6, right: 6, fontSize: 8, lineHeight: 11, color: 'rgba(255,255,255,.8)', writingDirection: 'ltr', textShadowColor: '#000', textShadowRadius: 2 }}>
            {MAP.credit}
          </Txt>
        </GestureHandlerRootView>

        <Button label={fix.state === 'looking' ? t(S.map.locating) : t(S.map.locate)} icon="hotspot" kind={me ? 'outline' : 'sand'} onPress={locate} />
        {note ? (
          <Txt variant="small" color={colors.ochre}>
            {t(note)}
          </Txt>
        ) : null}

        {sel ? (
          <View style={[card, { gap: 10 }]}>
            <View style={start}>
              <Txt variant="display" style={{ fontSize: 22, lineHeight: 32 }}>
                {t(sel.name)}
              </Txt>
              <Txt variant="small">
                {fmtKm(distanceKm(from, SITE_GEO[sel.id]))} {t(S.map.km)} {t(compass(bearing(from, SITE_GEO[sel.id])))} {t(me ? S.map.fromYou : S.map.fromDjanet)}
              </Txt>
            </View>
            <Button label={t(S.map.open)} onPress={() => router.push({ pathname: '/site/[id]', params: { id: sel.id } })} />
          </View>
        ) : null}

        <View style={{ gap: 8 }}>
          {list.map(({ s, km, dir }) => (
            <Pressable
              key={s.id}
              accessibilityRole="button"
              onPress={() => {
                setSelId(s.id);
                centerOn(toMap(SITE_GEO[s.id]), Math.max(scale.get(), 3));
              }}
              style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}>
              <Row style={[card, { padding: 12, gap: 10, alignItems: 'center', borderWidth: s.id === selId ? 1.5 : 0, borderColor: colors.ochre }]}>
                <Icon name="hotspot" size={18} color={colors.ochre} />
                <Txt variant="heading" style={{ flex: 1, fontSize: 15, lineHeight: 22 }}>
                  {t(s.name)}
                </Txt>
                <Txt variant="small" color={colors.textSoft}>
                  {fmtKm(km)} {t(S.map.km)} · {t(dir)}
                </Txt>
              </Row>
            </Pressable>
          ))}
        </View>
        <Txt variant="tiny" color={colors.muted}>
          {t(S.map.straight)} {t(S.map.privacy)}
        </Txt>
      </ScrollView>
    </SafeAreaView>
  );
}

/** Something placed at a map point that keeps its size while the map zooms. Pins stand on the point. */
function Marker({ at, base, scale, pin, children }: { at: { x: number; y: number }; base: number; scale: SharedValue<number>; pin?: boolean; children: ReactNode }) {
  const keep = useAnimatedStyle(() => ({ transform: [{ scale: 1 / scale.get() }] }));
  const W = 120;
  const H = pin ? 60 : 30;
  return (
    <Animated.View
      pointerEvents="box-none"
      style={[
        {
          position: 'absolute',
          left: at.x * base - W / 2,
          top: at.y * base - (pin ? H : H / 2),
          width: W,
          height: H,
          alignItems: 'center',
          justifyContent: pin ? 'flex-end' : 'center',
          transformOrigin: pin ? 'bottom' : 'center',
        },
        keep,
      ]}>
      {children}
    </Animated.View>
  );
}

function MapButton({ label, a11y, onPress }: { label: string; a11y: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11y}
      onPress={onPress}
      style={({ pressed }) => ({ width: 40, height: 40, borderRadius: 6, backgroundColor: 'rgba(22,16,13,.8)', alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.7 : 1 })}>
      <Txt style={{ fontFamily: fonts.bodyBold, fontSize: 22, lineHeight: 28, color: '#fff' }}>{label}</Txt>
    </Pressable>
  );
}
