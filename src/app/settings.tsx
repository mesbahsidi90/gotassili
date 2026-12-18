import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BackButton } from '@/components/back-button';
import { card, Icon, PageHeader, Row, Txt, type IconName } from '@/components/kit';
import { TabIcon } from '@/components/tab-icons';
import { S } from '@/data/strings';
import { PANOS_HOST } from '@/viewer/remote-panos';
import { useI18n, type Lang } from '@/i18n';
import { usePassport } from '@/passport';
import { colors, fonts } from '@/theme';

const LANGS: { id: Lang; label: string }[] = [
  { id: 'ar', label: 'العربية' },
  { id: 'fr', label: 'Français' },
  { id: 'en', label: 'English' },
];

export default function Settings() {
  const { t, start, lang, setLang } = useI18n();
  const { stamps, reset } = usePassport();
  // Wiping the stamps takes two taps, so it can't happen by accident.
  const [resetState, setResetState] = useState<'idle' | 'confirm' | 'done'>('idle');
  const hasStamps = Object.keys(stamps).length > 0;

  const onReset = () => {
    if (resetState === 'confirm') {
      reset();
      setResetState('done');
    } else setResetState('confirm');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ height: 56 }}>
        <BackButton style={{ position: 'absolute', top: 6 }} />
      </View>
      <ScrollView contentContainerStyle={{ padding: 22, paddingTop: 4, gap: 18, paddingBottom: 32 }}>
        <PageHeader eyebrow={t(S.settings.eyebrow)} title={t(S.settings.title)} />

        <View style={[card, { gap: 12, marginTop: 8 }]}>
          <Row style={{ gap: 10, alignItems: 'center' }}>
            <TabIcon name="tifinagh" size={24} color={colors.ochre} />
            <Txt variant="heading">{t(S.language.title)}</Txt>
          </Row>
          <Row style={{ gap: 8 }}>
            {LANGS.map((l) => {
              const on = l.id === lang;
              return (
                <Pressable
                  key={l.id}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  onPress={() => setLang(l.id)}
                  style={({ pressed }) => ({ flex: 1, opacity: pressed ? 0.85 : 1 })}>
                  <View style={{ height: 48, borderRadius: 6, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? colors.sandBtn : colors.surfaceHi, borderWidth: 1, borderColor: on ? colors.sandBtn : colors.line }}>
                    <Txt style={{ fontFamily: fonts.bodyBold, fontSize: 15, lineHeight: 22, color: on ? colors.ink : colors.text }}>{l.label}</Txt>
                  </View>
                </Pressable>
              );
            })}
          </Row>
          <Txt variant="tiny" color={colors.muted} style={start}>
            {'تماهق · Tamahaq'} — {t(S.language.soon)}
          </Txt>
        </View>

        <View style={{ gap: 10, marginTop: 8 }}>
          <SettingRow icon="replay" title={t(S.settings.howto)} hint={t(S.settings.howtoHint)} onPress={() => router.push({ pathname: '/welcome', params: { start: 'howto' } })} />
          <SettingRow icon="info" title={t(S.settings.credits)} hint={t(S.settings.creditsHint)} onPress={() => router.push('/credits')} />
          <SettingRow icon="shield" title={t(S.settings.privacy)} hint={t(S.settings.privacyHint)} onPress={() => Linking.openURL(`${PANOS_HOST}/privacy.html`)} />
          <SettingRow
            icon="passport"
            title={t(S.settings.resetStamps)}
            hint={resetState === 'confirm' ? t(S.settings.resetConfirm) : resetState === 'done' || !hasStamps ? t(S.settings.resetDone) : `${Object.keys(stamps).length} ✓`}
            tone={resetState === 'confirm' ? colors.ochre : undefined}
            disabled={!hasStamps && resetState !== 'confirm'}
            onPress={onReset}
          />
        </View>

        <View style={[card, { gap: 8 }]}>
          <Row style={{ gap: 10, alignItems: 'center' }}>
            <Icon name="info" size={22} color={colors.ochre} />
            <Txt variant="heading">{t(S.settings.about)}</Txt>
          </Row>
          <Txt variant="small" color={colors.textSoft} style={{ lineHeight: 22 }}>
            {t(S.settings.aboutText)}
          </Txt>
          <View style={start}>
            <Txt variant="tiny">
              {t(S.settings.version)} {Constants.expoConfig?.version ?? '1.0.0'}
            </Txt>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function SettingRow({ icon, title, hint, onPress, tone, disabled }: { icon: IconName; title: string; hint: string; onPress: () => void; tone?: string; disabled?: boolean }) {
  const { start } = useI18n();
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled} onPress={onPress} style={({ pressed }) => ({ opacity: disabled ? 0.5 : pressed ? 0.85 : 1 })}>
      <Row style={[card, { gap: 14, alignItems: 'center' }]}>
        <Icon name={icon} size={26} color={tone ?? colors.text} strokeWidth={1.5} />
        <View style={[{ flex: 1 }, start]}>
          <Txt variant="heading">{title}</Txt>
          <Txt variant="small" color={tone}>
            {hint}
          </Txt>
        </View>
      </Row>
    </Pressable>
  );
}
