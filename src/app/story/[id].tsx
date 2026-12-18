import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { cancelAnimation, Easing, FadeIn, FadeInDown, interpolate, useAnimatedStyle, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { Fade } from '@/components/fade';
import { Icon, Txt } from '@/components/kit';
import { markStorySeen } from '@/components/stories-row';
import { useContent } from '@/content';
import { storyImage, type StoryGroup } from '@/data/stories';
import { S } from '@/data/strings';
import { useI18n } from '@/i18n';
import { colors, fonts } from '@/theme';

const DURATION = 6500;

type Pos = { g: number; s: number; closed: boolean };
/** The slide after p: the next one in the group, then the next group, then close. */
const forwardIn = (list: StoryGroup[]) => (p: Pos): Pos =>
  p.s < (list[p.g]?.slides.length ?? 0) - 1 ? { ...p, s: p.s + 1 } : p.g < list.length - 1 ? { g: p.g + 1, s: 0, closed: false } : { ...p, closed: true };
const backward = (p: Pos): Pos => (p.s > 0 ? { ...p, s: p.s - 1 } : p.g > 0 ? { g: p.g - 1, s: 0, closed: false } : p);

const PAGES = ['offers', 'planner', 'map', 'news', 'timeline'] as const;
/** Follows a story button: an app page, a site, or a web address. */
function follow(to: string) {
  if (/^https:\/\//.test(to)) {
    Linking.openURL(to).catch(() => {});
    return;
  }
  if (to.startsWith('site:')) router.replace({ pathname: '/site/[id]', params: { id: to.slice(5) } });
  else if ((PAGES as readonly string[]).includes(to)) router.replace(`/${to as (typeof PAGES)[number]}`);
}

/**
 * Full-screen stories: each slide plays for a few seconds with a slow zoom on the photo.
 * Tap the end side for next, the start side for back, hold to pause, swipe down to close.
 */
export default function StoryViewer() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, rtl, row } = useI18n();
  const insets = useSafeAreaInsets();
  const { stories: STORIES } = useContent();
  const forward = forwardIn(STORIES);
  const [pos, setPos] = useState<Pos>(() => ({ g: Math.max(0, STORIES.findIndex((x) => x.id === id)), s: 0, closed: false }));
  const gi = pos.g;
  const si = pos.s;
  const group = STORIES[gi] ?? STORIES[0];
  const slide = group.slides[si] ?? group.slides[0];
  const photo = storyImage(slide.photo);

  const progress = useSharedValue(0);
  const zoom = useSharedValue(0);
  const drag = useSharedValue(0);

  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const next = () => setPos(forward);
  const prev = () => {
    if (gi === 0 && si === 0) {
      progress.set(0);
      play();
    } else setPos(backward);
  };

  useEffect(() => {
    if (pos.closed) close();
  }, [pos.closed]);

  const play = () => {
    const left = DURATION * (1 - progress.get());
    progress.set(
      withTiming(1, { duration: left, easing: Easing.linear }, (finished) => {
        if (finished) scheduleOnRN(setPos, forward);
      }),
    );
  };
  const pause = () => cancelAnimation(progress);

  useEffect(() => {
    markStorySeen(group.id);
  }, [group.id]);

  useEffect(() => {
    progress.set(0);
    zoom.set(0);
    zoom.set(withTiming(1, { duration: DURATION + 1500, easing: Easing.out(Easing.quad) }));
    play();
    return pause;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gi, si]);

  const swipe = Gesture.Pan()
    .activeOffsetY(18)
    .onStart(() => {
      cancelAnimation(progress);
    })
    .onUpdate((e) => {
      drag.set(Math.max(0, e.translationY));
    })
    .onEnd((e) => {
      if (e.translationY > 110 || e.velocityY > 900) {
        scheduleOnRN(close);
      } else {
        drag.set(withTiming(0));
        scheduleOnRN(play);
      }
    });

  const sheet = useAnimatedStyle(() => ({
    transform: [{ translateY: drag.get() }, { scale: interpolate(drag.get(), [0, 400], [1, 0.88], 'clamp') }],
    borderRadius: interpolate(drag.get(), [0, 60], [0, 18], 'clamp'),
  }));
  const kenBurns = useAnimatedStyle(() => ({
    transform: [{ scale: 1.04 + zoom.get() * 0.12 }, { translateX: (rtl ? 1 : -1) * zoom.get() * 14 }],
  }));

  // tap zones: the end side goes forward (left in Arabic, right in French and English)
  const back = (
    <Pressable key="back" accessibilityRole="button" accessibilityLabel={t(S.stories.previous)} style={{ flex: 35 }} onPressIn={pause} onPressOut={play} onPress={prev} delayLongPress={250} onLongPress={() => {}} />
  );
  const fwd = (
    <Pressable key="fwd" accessibilityRole="button" accessibilityLabel={t(S.stories.next)} style={{ flex: 65 }} onPressIn={pause} onPressOut={play} onPress={next} delayLongPress={250} onLongPress={() => {}} />
  );

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: '#000' }}>
      <GestureDetector gesture={swipe}>
        <Animated.View style={[{ flex: 1, overflow: 'hidden', backgroundColor: colors.viewerBg }, sheet]}>
          <Animated.View key={`${gi}-${si}`} entering={FadeIn.duration(350)} style={StyleSheet.absoluteFill}>
            <Animated.View style={[StyleSheet.absoluteFill, kenBurns]}>
              <Image source={photo.source} contentFit="cover" style={StyleSheet.absoluteFill} />
            </Animated.View>
          </Animated.View>

          <Fade from="top" max={0.6} style={{ height: 150 + insets.top }} />
          <Fade max={0.85} style={{ height: 380 }} />

          <View style={[StyleSheet.absoluteFill, { flexDirection: 'row' }]}>{rtl ? [fwd, back] : [back, fwd]}</View>

          <View pointerEvents="box-none" style={{ paddingTop: insets.top + 8, paddingHorizontal: 12, gap: 12 }}>
            <View style={[row, { gap: 4 }]}>
              {group.slides.map((_, i) => (
                <Bar key={i} state={i < si ? 'done' : i === si ? 'now' : 'todo'} progress={progress} rtl={rtl} />
              ))}
            </View>
            <View style={[row, { alignItems: 'center', gap: 10 }]} pointerEvents="box-none">
              <Image source={storyImage(group.cover).source} contentFit="cover" style={{ width: 34, height: 34, borderRadius: 17, borderWidth: 1.5, borderColor: colors.sandBtn }} />
              <Txt style={{ fontFamily: fonts.bodyBold, fontSize: 14, lineHeight: 20, color: '#fff' }}>{t(group.label)}</Txt>
              <Txt style={{ fontSize: 12, lineHeight: 18, color: 'rgba(255,255,255,.7)' }}>
                {si + 1}/{group.slides.length}
              </Txt>
              <View style={{ flex: 1 }} pointerEvents="none" />
              <Pressable accessibilityRole="button" accessibilityLabel={t(S.stories.close)} hitSlop={12} onPress={close} style={{ padding: 6 }}>
                <Icon name="close" size={24} color="#fff" />
              </Pressable>
            </View>
          </View>

          <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 22, paddingBottom: insets.bottom + 22, gap: 10 }}>
            <Animated.View key={`t-${gi}-${si}`} entering={FadeInDown.duration(500).delay(120)} pointerEvents="box-none" style={{ gap: 10 }}>
              <Txt style={{ fontFamily: fonts.display, fontSize: 30, lineHeight: 42, color: '#fff', textShadowColor: 'rgba(0,0,0,.5)', textShadowRadius: 8, textAlign: rtl ? 'right' : 'left' }}>
                {t(slide.title)}
              </Txt>
              <Txt style={{ fontSize: 16, lineHeight: 27, color: 'rgba(255,255,255,.92)', textAlign: rtl ? 'right' : 'left' }}>{t(slide.text)}</Txt>
              {slide.link ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => follow(slide.link!.to)}
                  style={({ pressed }) => [row, { alignSelf: rtl ? 'flex-end' : 'flex-start', alignItems: 'center', gap: 8, backgroundColor: colors.sandBtn, borderRadius: 999, paddingVertical: 11, paddingHorizontal: 20, marginTop: 6, opacity: pressed ? 0.85 : 1 }]}>
                  <Txt style={{ fontFamily: fonts.bodyBold, fontSize: 15, lineHeight: 21, color: colors.ink }}>{t(slide.link.label)}</Txt>
                  <Icon name={rtl ? 'forward' : 'back'} size={16} color={colors.ink} />
                </Pressable>
              ) : null}
            </Animated.View>
            <Txt style={{ fontSize: 9, lineHeight: 12, color: 'rgba(255,255,255,.55)', writingDirection: 'ltr', textAlign: rtl ? 'right' : 'left' }}>
              {slide.credit ? `© ${slide.credit}` : photo.credit}
            </Txt>
          </View>
        </Animated.View>
      </GestureDetector>
    </GestureHandlerRootView>
  );
}

/** A progress segment at the top. The current one fills over the slide's time. */
function Bar({ state, progress, rtl }: { state: 'done' | 'now' | 'todo'; progress: SharedValue<number>; rtl: boolean }) {
  const fill = useAnimatedStyle(() => ({ width: `${(state === 'done' ? 1 : state === 'now' ? progress.get() : 0) * 100}%` }));
  return (
    <View style={{ flex: 1, height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,.3)', overflow: 'hidden', alignItems: rtl ? 'flex-end' : 'flex-start' }}>
      <Animated.View style={[{ height: 3, backgroundColor: '#fff', borderRadius: 2 }, fill]} />
    </View>
  );
}
