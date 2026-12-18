import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { Easing, FadeInDown, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { card, Icon, PageHeader, Pill, Row, SectionTitle, Txt } from '@/components/kit';
import { EssentialsGrid } from '@/components/essentials-grid';
import { Fade } from '@/components/fade';
import { NewsCard } from '@/components/news-card';
import { PhotoPill, PhotoSlide } from '@/components/photo-slide';
import { Slider } from '@/components/slider';
import { StoriesRow } from '@/components/stories-row';
import { FactSlide, PlaceSlide } from '@/components/slides';
import { useContent } from '@/content';
import { PHOTOS, type PhotoKey } from '@/data/photos';
import { ABOUT_TASSILI, PLACES } from '@/data/places';
import { CULTURE, INTRO } from '@/data/sites';
import { S } from '@/data/strings';
import { useI18n } from '@/i18n';
import { usePassport } from '@/passport';
import { colors, fonts } from '@/theme';

/** Experiences: the story of the Tassili, its sites, its living culture and the passport. */
export default function Experiences() {
  const { t, rtl, start, row } = useI18n();
  const { stamps } = usePassport();
  const { sites: SITES, highlight, events, posts } = useContent();
  const newsCount = events.length + posts.length;
  const count = SITES.filter((s) => stamps[s.id]).length;
  const hour = new Date().getHours();
  const greet = hour >= 5 && hour < 12 ? S.greeting.morning : hour >= 12 && hour < 18 ? S.greeting.afternoon : S.greeting.evening;

  // the big photo drifts slowly, back and forth
  const z = useSharedValue(0);
  useEffect(() => {
    z.set(withRepeat(withTiming(1, { duration: 16000, easing: Easing.inOut(Easing.quad) }), -1, true));
  }, [z]);
  const drift = useAnimatedStyle(() => ({ transform: [{ scale: 1.05 + z.get() * 0.1 }, { translateX: (z.get() - 0.5) * 18 }] }));

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ padding: 22, paddingTop: 14, gap: 18, paddingBottom: 32 }}>
        <Animated.View entering={FadeInDown.duration(500)} style={[row, { alignItems: 'center', gap: 12 }]}>
          <View style={[{ flex: 1 }, start]}>
            <Txt variant="small" color={colors.ochre} style={{ fontFamily: fonts.bodySemi, letterSpacing: 0.5 }}>
              {S.greeting.tamahaq} · {t(greet)}
            </Txt>
            <Txt variant="display" style={{ fontSize: 24, lineHeight: 36 }}>
              {t(S.greeting.line)}
            </Txt>
          </View>
          <View accessibilityLabel={`${count} / ${SITES.length} ${t(S.greeting.stamps)}`} style={{ alignItems: 'center', gap: 2 }}>
            <View style={{ width: 46, height: 46, borderRadius: 23, borderWidth: 1.5, borderColor: colors.ochre, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(224,138,87,.12)' }}>
              <Icon name="passport" size={22} color={colors.ochre} />
            </View>
            <Txt variant="tiny" color={colors.ochre}>
              {count}/{SITES.length}
            </Txt>
          </View>
        </Animated.View>

        <StoriesRow />

        <Animated.View entering={FadeInDown.duration(600).delay(150)} style={{ height: 230, borderRadius: 14, overflow: 'hidden', backgroundColor: colors.surface }}>
          <Animated.View style={[StyleSheet.absoluteFill, drift]}>
            <Image source={PHOTOS.hero.src} contentFit="cover" transition={300} style={StyleSheet.absoluteFill} />
          </Animated.View>
          <Fade color="#0D0806" max={0.88} style={{ height: 160 }} />
          <View style={[{ position: 'absolute', left: 18, right: 18, bottom: 16 }, start]}>
            <Txt variant="hero" style={{ fontSize: 34, lineHeight: 46, color: '#fff' }}>
              {t(S.greeting.heroTitle)}
            </Txt>
            <Txt variant="small" color="rgba(255,255,255,.85)">
              {t(S.greeting.heroLine)}
            </Txt>
          </View>
          <Txt style={{ position: 'absolute', top: 8, end: 12, fontSize: 9, lineHeight: 12, color: 'rgba(255,255,255,.7)', writingDirection: 'ltr' }}>© {PHOTOS.hero.author}</Txt>
        </Animated.View>

        {highlight ? (
          <Pressable accessibilityRole="button" onPress={() => router.push('/news')} style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>
            <NewsCard item={highlight} compact />
          </Pressable>
        ) : null}
        <SectionTitle>{t(S.essentials.title)}</SectionTitle>
        <EssentialsGrid />

        <PageHeader eyebrow={t(INTRO.eyebrow)} title={t(INTRO.title)} />
        <View style={{ gap: 14, marginTop: 6 }}>
          {INTRO.paragraphs.map((p) => (
            <Txt key={p.ar} variant="body">
              {t(p)}
            </Txt>
          ))}
        </View>

        <Pressable accessibilityRole="button" onPress={() => router.push('/timeline')} style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>
          <Row style={{ backgroundColor: colors.sandBtn, borderRadius: 6, padding: 16, gap: 14, alignItems: 'center' }}>
            <Icon name="roundhead" size={32} color={colors.ink} strokeWidth={1.5} />
            <View style={[{ flex: 1 }, start]}>
              <Txt variant="heading" color={colors.ink}>
                {t(S.timeline.open)}
              </Txt>
              <Txt variant="small" color="#5A4535">
                {t(S.timeline.openHint)}
              </Txt>
            </View>
            <Icon name={rtl ? 'forward' : 'back'} size={20} color={colors.ink} />
          </Row>
        </Pressable>

        {newsCount > 0 ? (
          <Pressable accessibilityRole="button" onPress={() => router.push('/news')} style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>
            <Row style={[card, { gap: 12, alignItems: 'center' }]}>
              <Icon name="calendar" size={24} color={colors.ochre} />
              <Txt variant="heading" style={{ flex: 1 }}>
                {t(S.news.title)}
              </Txt>
              <Pill label={String(newsCount)} />
              <Icon name={rtl ? 'forward' : 'back'} size={18} color={colors.muted} />
            </Row>
          </Pressable>
        ) : null}

        <SectionTitle>{t(S.experiences.about)}</SectionTitle>
        <Slider items={ABOUT_TASSILI} keyOf={(f) => f.id} render={(f) => <FactSlide fact={f} />} width={0.7} />

        <SectionTitle>{t(S.experiences.sites)}</SectionTitle>
        <Slider
          items={SITES}
          keyOf={(s) => s.id}
          width={0.82}
          render={(s) => {
            const photo = PHOTOS[s.id as PhotoKey];
            return (
              <PhotoSlide
                photo={photo ?? { src: s.pano, author: '', file: '', license: '', page: '', caption: s.name }}
                title={t(s.name)}
                subtitle={t(s.place)}
                height={240}
                onPress={() => router.push({ pathname: '/site/[id]', params: { id: s.id } })}
                tags={
                  <>
                    <PhotoPill label={t(s.tag)} tone="ochre" />
                    <PhotoPill label={'⁦360°⁩'} />
                    {stamps[s.id] ? <PhotoPill label={t(S.experiences.visited)} tone="green" /> : null}
                  </>
                }
              />
            );
          }}
        />

        <SectionTitle>{t(S.experiences.places)}</SectionTitle>
        <Slider items={PLACES} keyOf={(p) => p.id} render={(p) => <PlaceSlide place={p} />} />

        <SectionTitle>{t(S.experiences.culture)}</SectionTitle>
        <Slider
          items={CULTURE}
          keyOf={(c) => c.title.fr}
          render={(c) => (
            <PhotoSlide photo={PHOTOS[c.photo]} title={t(c.title)} height={190} tags={c.unesco ? <PhotoPill label={t(S.experiences.unesco)} tone="ochre" /> : undefined}>
              <Txt variant="small" color={colors.textSoft} style={{ lineHeight: 23 }}>
                {t(c.text)}
              </Txt>
            </PhotoSlide>
          )}
        />

        <View style={{ borderWidth: 1, borderColor: colors.line, borderRadius: 6, padding: 18, gap: 12, marginTop: 8 }}>
          <Row style={{ justifyContent: 'space-between', alignItems: 'center' }}>
            <Txt variant="title">{t(S.experiences.passport)}</Txt>
            <Txt variant="heading" color={colors.ochre}>
              {count} / {SITES.length}
            </Txt>
          </Row>
          <Txt variant="small">{t(S.experiences.passportHint)}</Txt>
          <Row style={{ flexWrap: 'wrap', rowGap: 14 }}>
            {SITES.map((s) => {
              const got = !!stamps[s.id];
              return (
                <View key={s.id} style={{ width: '33.33%', alignItems: 'center', gap: 6 }}>
                  <View
                    accessibilityLabel={t(s.name)}
                    style={{ width: 64, height: 64, borderRadius: 999, borderWidth: 2, borderStyle: 'dashed', borderColor: got ? colors.ochre : colors.line, backgroundColor: got ? 'rgba(224,138,87,.16)' : 'transparent', alignItems: 'center', justifyContent: 'center', padding: 4 }}>
                    <Txt color={got ? colors.ochre : colors.muted} style={{ fontFamily: fonts.display, fontSize: got ? 12 : 18, lineHeight: got ? 16 : 24, textAlign: 'center' }}>
                      {got ? t(s.name) : '?'}
                    </Txt>
                  </View>
                  <Txt variant="tiny" style={{ textAlign: 'center' }}>
                    {t(s.name)}
                  </Txt>
                </View>
              );
            })}
          </Row>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
