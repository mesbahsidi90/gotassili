import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icon, PageHeader, Row, Txt } from '@/components/kit';
import { S } from '@/data/strings';
import { useI18n, type Lang } from '@/i18n';
import { colors, fonts } from '@/theme';

const LANGS: { id: Lang | 'tmh'; label: string; native: string }[] = [
  { id: 'ar', label: 'العربية', native: 'Arabic · Arabe' },
  { id: 'fr', label: 'Français', native: 'French · فرنسية' },
  { id: 'en', label: 'English', native: 'Anglais · إنجليزية' },
  // Tamahaq, the Tuareg language of the Tassili: added with speakers from Djanet.
  { id: 'tmh', label: 'تماهق · Tamahaq', native: '' },
];

export default function Language() {
  const { t, lang, setLang } = useI18n();
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ padding: 22, paddingTop: 28, gap: 18, paddingBottom: 32 }}>
        <PageHeader eyebrow={t(S.language.eyebrow)} title={t(S.language.title)} />
        <View style={{ gap: 12, marginTop: 10 }}>
          {LANGS.map((l) => {
            const soon = l.id === 'tmh';
            const on = l.id === lang;
            return (
              <Pressable
                key={l.id}
                accessibilityRole="radio"
                accessibilityState={{ checked: on, disabled: soon }}
                disabled={soon}
                onPress={() => !soon && setLang(l.id as Lang)}
                style={({ pressed }) => ({ opacity: soon ? 0.45 : pressed ? 0.85 : 1 })}>
                <Row style={{ minHeight: 68, paddingHorizontal: 18, alignItems: 'center', gap: 14, borderRadius: 6, backgroundColor: on ? colors.sandBtn : colors.surface }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: fonts.bodyBold, fontSize: 18, lineHeight: 28, color: on ? colors.ink : colors.text, textAlign: l.id === 'fr' || l.id === 'en' ? 'left' : 'right' }}>{l.label}</Text>
                    {l.native || soon ? (
                      <Text style={{ fontFamily: fonts.body, fontSize: 12, lineHeight: 18, color: on ? '#5A4535' : colors.muted, textAlign: l.id === 'fr' || l.id === 'en' ? 'left' : 'right' }}>{soon ? t(S.language.soon) : l.native}</Text>
                    ) : null}
                  </View>
                  {on ? <Icon name="check" size={22} color={colors.ink} strokeWidth={2.2} /> : null}
                </Row>
              </Pressable>
            );
          })}
        </View>
        <Txt variant="small">{t(S.language.anytime)}</Txt>
      </ScrollView>
    </SafeAreaView>
  );
}
