import AsyncStorage from '@react-native-async-storage/async-storage';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, Pressable, View } from 'react-native';
import Animated, { FadeInRight, FadeInLeft } from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';

import { Txt } from '@/components/kit';
import { useContent } from '@/content';
import { storyImage } from '@/data/stories';
import { useI18n } from '@/i18n';
import { colors, fonts } from '@/theme';

const KEY = 'rouh-tassili/stories-seen/v1';
let seen = new Set<string>();
let loading: Promise<void> | null = null;
const listeners = new Set<(s: Set<string>) => void>();

/** Reads the saved list once; every later change waits for it, so nothing saved is lost. */
function load() {
  loading ??= AsyncStorage.getItem(KEY)
    .then((raw) => {
      if (raw) seen = new Set([...(JSON.parse(raw) as string[]), ...seen]);
      listeners.forEach((l) => l(seen));
    })
    .catch(() => {});
  return loading;
}

/** Which story bubbles the visitor already opened (kept on the phone). */
export function useSeenStories() {
  const [value, setValue] = useState(seen);
  useEffect(() => {
    listeners.add(setValue);
    load();
    return () => {
      listeners.delete(setValue);
    };
  }, []);
  return value;
}

export function markStorySeen(id: string) {
  load().then(() => {
    if (seen.has(id)) return;
    seen = new Set(seen).add(id);
    listeners.forEach((l) => l(seen));
    AsyncStorage.setItem(KEY, JSON.stringify([...seen])).catch(() => {});
  });
}

const SIZE = 74;

/** Ring around a story photo: ochre-to-sand gradient while unseen, a thin muted line once seen. */
function Ring({ seen: done, id }: { seen: boolean; id: string }) {
  const r = SIZE / 2 - 2;
  return (
    <Svg width={SIZE} height={SIZE} style={{ position: 'absolute' }}>
      <Defs>
        <LinearGradient id={`g-${id}`} x1="0" y1="1" x2="1" y2="0">
          <Stop offset="0" stopColor={colors.ochreDeep} />
          <Stop offset="0.55" stopColor={colors.ochre} />
          <Stop offset="1" stopColor="#F3D9A4" />
        </LinearGradient>
      </Defs>
      <Circle cx={SIZE / 2} cy={SIZE / 2} r={r} stroke={done ? colors.line : `url(#g-${id})`} strokeWidth={done ? 1.5 : 3} fill="none" />
    </Svg>
  );
}

/** Round "stories" at the top of the home screen; each one opens full screen. */
export function StoriesRow() {
  const { t, rtl } = useI18n();
  const done = useSeenStories();
  const { stories: STORIES } = useContent();
  // unseen first, keeping the editorial order inside each half
  const ordered = [...STORIES.filter((g) => !done.has(g.id)), ...STORIES.filter((g) => done.has(g.id))];
  const Enter = rtl ? FadeInLeft : FadeInRight;

  return (
    <FlatList
      horizontal
      inverted={rtl}
      data={ordered}
      keyExtractor={(g) => g.id}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 14, paddingHorizontal: 22 }}
      style={{ marginHorizontal: -22, flexGrow: 0 }}
      renderItem={({ item: g, index: i }) => {
        const isSeen = done.has(g.id);
        return (
          <Animated.View entering={Enter.delay(80 * i).duration(450)}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t(g.label)}
              onPress={() => router.push({ pathname: '/story/[id]', params: { id: g.id } })}
              style={({ pressed }) => ({ alignItems: 'center', gap: 6, width: SIZE, transform: [{ scale: pressed ? 0.94 : 1 }] })}>
              <View style={{ width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center' }}>
                <Ring seen={isSeen} id={g.id} />
                <Image source={storyImage(g.cover).source} contentFit="cover" style={{ width: SIZE - 12, height: SIZE - 12, borderRadius: SIZE, opacity: isSeen ? 0.75 : 1 }} />
              </View>
              <Txt numberOfLines={1} style={{ fontFamily: isSeen ? fonts.body : fonts.bodySemi, fontSize: 12, lineHeight: 17, color: isSeen ? colors.muted : colors.text }}>
                {t(g.label)}
              </Txt>
            </Pressable>
          </Animated.View>
        );
      }}
    />
  );
}
