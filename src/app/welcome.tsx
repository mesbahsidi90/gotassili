import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAccount } from '@/account';
import { Fade } from '@/components/fade';
import { GoogleButton } from '@/components/google-button';
import { Button, Txt } from '@/components/kit';
import { TabIcon, type TabIconName } from '@/components/tab-icons';
import { PHOTOS, type PhotoKey } from '@/data/photos';
import { S } from '@/data/strings';
import { useI18n, type Lang } from '@/i18n';
import { colors, fonts } from '@/theme';

/**
 * First launch: choose a language over a full-screen desert image, then the onboarding slides.
 * My account and Settings open the slides again (?start=howto).
 */
export default function Welcome() {
  const { start } = useLocalSearchParams<{ start?: string }>();
  const [step, setStep] = useState(start === 'howto' ? 1 : 0);
  return step === 0 ? <ChooseLanguage onChosen={() => setStep(1)} /> : <HowTo replay={start === 'howto'} />;
}

function ChooseLanguage({ onChosen }: { onChosen: () => void }) {
  const { setLang } = useI18n();
  const choose = (lang: Lang) => {
    setLang(lang);
    onChosen();
  };
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Image source={PHOTOS.hero.src} contentFit="cover" style={StyleSheet.absoluteFill} />
      <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(22,16,13,.55)' }]} />
      <SafeAreaView style={{ flex: 1, padding: 24, justifyContent: 'space-between' }}>
        <View />
        <Image
          source={require('@/assets/images/logo-badge.png')}
          accessibilityLabel="Go Tassili"
          contentFit="contain"
          style={{ width: '64%', maxWidth: 320, aspectRatio: 1, alignSelf: 'center' }}
        />
        <View style={{ gap: 18 }}>
          <Text style={[styles.center, { fontFamily: fonts.bodySemi, fontSize: 16, lineHeight: 26, color: colors.text }]}>{S.welcome.prompt}</Text>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <LangButton label="English" onPress={() => choose('en')} />
            <LangButton label="Français" onPress={() => choose('fr')} />
            <LangButton label="العربية" onPress={() => choose('ar')} />
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

function LangButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => ({ flex: 1, opacity: pressed ? 0.8 : 1 })}>
      <View style={{ height: 58, backgroundColor: colors.sandBtn, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontFamily: fonts.bodyBold, fontSize: 17, color: colors.ink }}>{label}</Text>
      </View>
    </Pressable>
  );
}

/**
 * Four full-screen slides, one per part of the app, each over a photo of the Tassili. The last one
 * offers to sign in with Google, or to go on as a visitor.
 */
function HowTo({ replay }: { replay: boolean }) {
  const { t, finishOnboarding, row, rtl } = useI18n();
  const { user } = useAccount();
  const insets = useSafeAreaInsets();
  const [i, setI] = useState(0);
  const slides = S.onboarding.slides;
  const last = i === slides.length - 1;
  const slide = slides[i];

  const done = () => {
    finishOnboarding();
    if (replay && router.canGoBack()) router.back();
    else router.replace('/');
  };
  const go = (by: number) => setI((k) => Math.min(slides.length - 1, Math.max(0, k + by)));
  // a swipe towards the reading direction moves on
  const swipe = Gesture.Pan()
    .runOnJS(true)
    .activeOffsetX([-24, 24])
    .onEnd((e) => {
      if (Math.abs(e.translationX) < 50) return;
      go((e.translationX < 0) !== rtl ? 1 : -1);
    });

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
    <GestureDetector gesture={swipe}>
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <Animated.View key={slide.photo} entering={FadeIn.duration(450)} style={{ height: last && !user ? '46%' : '58%' }}>
          <Image source={PHOTOS[slide.photo as PhotoKey].src} contentFit="cover" style={StyleSheet.absoluteFill} />
          <Fade color={colors.bg} max={1} style={{ height: 220 }} />
        </Animated.View>

        {/* "Skip" at the reading end of the top bar */}
        <View style={{ position: 'absolute', top: insets.top + 8, left: 16, right: 16, alignItems: rtl ? 'flex-start' : 'flex-end' }}>
          {!last ? (
            <Pressable accessibilityRole="button" onPress={done} hitSlop={12} style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: 'rgba(17,12,10,.55)' }}>
              <Txt variant="small" color="#fff">
                {t(S.onboarding.skip)}
              </Txt>
            </Pressable>
          ) : null}
        </View>

        <View style={{ flex: 1, marginTop: -70, paddingHorizontal: 26, paddingBottom: insets.bottom + 18, gap: 16 }}>
          <Animated.View key={i} entering={FadeInDown.duration(420)} style={{ alignItems: 'center', gap: 12 }}>
            <View style={{ width: 76, height: 76, borderRadius: 38, backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.ochre, alignItems: 'center', justifyContent: 'center' }}>
              <TabIcon name={slide.icon as TabIconName} size={46} color={colors.ochre} />
            </View>
            <Txt variant="hero" style={{ fontSize: 30, lineHeight: 42, textAlign: 'center' }}>
              {t(slide.title)}
            </Txt>
            <Txt variant="body" color={colors.textSoft} style={{ textAlign: 'center', lineHeight: 26 }}>
              {t(slide.text)}
            </Txt>
          </Animated.View>

          <View style={{ flex: 1 }} />

          <View style={[row, { justifyContent: 'center', gap: 8 }]}>
            {slides.map((_, k) => (
              <Pressable key={k} accessibilityRole="button" accessibilityLabel={`${k + 1} / ${slides.length}`} onPress={() => setI(k)} hitSlop={8}>
                <View style={{ width: k === i ? 26 : 8, height: 8, borderRadius: 4, backgroundColor: k === i ? colors.ochre : colors.line }} />
              </Pressable>
            ))}
          </View>

          {last ? (
            <View style={{ gap: 10 }}>
              {user ? null : (
                <>
                  <Txt variant="small" color={colors.muted} style={{ textAlign: 'center' }}>
                    {t(S.signin.why)}
                  </Txt>
                  <GoogleButton onDone={done} />
                </>
              )}
              <Button label={t(user ? S.onboarding.start : S.signin.guest)} kind={user ? 'sand' : 'outline'} onPress={done} />
            </View>
          ) : (
            <Button label={t(S.onboarding.next)} onPress={() => go(1)} />
          )}
        </View>
      </View>
    </GestureDetector>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({ center: { textAlign: 'center' } });
