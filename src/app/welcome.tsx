import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Icon, Txt, type IconName } from '@/components/kit';
import { PHOTOS } from '@/data/photos';
import { S } from '@/data/strings';
import { useI18n, type Lang } from '@/i18n';
import { colors, fonts } from '@/theme';

/**
 * First launch: choose a language over a full-screen desert image, then three short
 * "how to use" screens. Settings can open the how-to again (?start=howto).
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
        <View style={{ alignItems: 'center', gap: 4 }}>
          <Text style={[styles.center, { fontFamily: fonts.displayLight, fontSize: 30, lineHeight: 44, color: colors.text, opacity: 0.85 }]}>روح</Text>
          <Text style={[styles.center, { fontFamily: fonts.display, fontSize: 62, lineHeight: 84, color: colors.text }]}>التاسيلي</Text>
          <Text style={[styles.center, { fontFamily: fonts.displayMedium, fontSize: 15, letterSpacing: 6, color: colors.sandBtn }]}>ROUH TASSILI</Text>
        </View>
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

function HowTo({ replay }: { replay: boolean }) {
  const { t, finishOnboarding, row, rtl } = useI18n();
  const [i, setI] = useState(0);
  const steps = S.howto.steps;
  const last = i === steps.length - 1;

  const done = () => {
    finishOnboarding();
    if (replay && router.canGoBack()) router.back();
    else router.replace('/');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg, padding: 24 }}>
      {/* "Skip" sits at the reading end of the top bar */}
      <View style={{ alignItems: rtl ? 'flex-start' : 'flex-end', minHeight: 44 }}>
        {!last ? (
          <Pressable accessibilityRole="button" onPress={done} hitSlop={12} style={{ padding: 8 }}>
            <Txt variant="small" color={colors.textSoft}>
              {t(S.howto.skip)}
            </Txt>
          </Pressable>
        ) : null}
      </View>

      <View style={{ flex: 1, justifyContent: 'center', gap: 44 }}>
        <View style={{ alignItems: 'center' }}>
          <HeaderCentered eyebrow={t(S.howto.eyebrow)} title={t(S.howto.title)} />
        </View>
        <View style={{ alignItems: 'center' }}>
          <View style={{ width: 132, height: 132, borderRadius: 999, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name={steps[i].icon as IconName} size={72} color={colors.text} strokeWidth={1.2} />
          </View>
        </View>
        <Txt variant="heading" style={{ textAlign: 'center', fontSize: 19, lineHeight: 32, paddingHorizontal: 8 }}>
          {t(steps[i].text)}
        </Txt>
        <Button label={t(last ? S.howto.done : S.howto.next)} onPress={() => (last ? done() : setI(i + 1))} style={{ alignSelf: 'center', minWidth: 190 }} />
      </View>

      <View style={[row, { justifyContent: 'center', gap: 14, paddingVertical: 12 }]}>
        {steps.map((_, k) => (
          <View
            key={k}
            style={{ width: 12, height: 12, borderRadius: 999, backgroundColor: k === i ? colors.text : 'transparent', borderWidth: 1.5, borderColor: colors.text }}
          />
        ))}
      </View>
    </SafeAreaView>
  );
}

function HeaderCentered({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <View style={{ alignItems: 'center' }}>
      <Txt variant="eyebrow" style={{ textAlign: 'center' }}>
        {eyebrow}
      </Txt>
      <Txt variant="hero" style={{ textAlign: 'center' }}>
        {title}
      </Txt>
      <View style={{ width: 72, height: 4, backgroundColor: colors.text, marginTop: 10 }} />
    </View>
  );
}

const styles = StyleSheet.create({ center: { textAlign: 'center' } });
