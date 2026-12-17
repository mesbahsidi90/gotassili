import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BackButton } from '@/components/back-button';
import { Button, Icon, PageHeader, Row, Txt } from '@/components/kit';
import { S } from '@/data/strings';
import { useI18n } from '@/i18n';
import { cleanCode, CODE_RE } from '@/live/session';
import { colors, fonts } from '@/theme';

/** Join a guide's live tour with the code shown on the guide's phone. */
export default function JoinLive() {
  const { t, rtl } = useI18n();
  const [code, setCode] = useState('');
  const ok = CODE_RE.test(code);
  const join = () => ok && router.push({ pathname: '/live/[code]', params: { code } });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ height: 56 }}>
        <BackButton style={{ position: 'absolute', top: 6 }} />
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 22, paddingTop: 4, gap: 16, paddingBottom: 36 }}>
        <PageHeader eyebrow={t(S.live.eyebrow)} title={t(S.live.title)} />
        <Txt variant="body">{t(S.live.intro)}</Txt>

        <Txt variant="heading" style={{ marginTop: 8 }}>
          {t(S.live.code)}
        </Txt>
        <TextInput
          value={code}
          onChangeText={(v) => setCode(cleanCode(v))}
          onSubmitEditing={join}
          autoCapitalize="characters"
          autoCorrect={false}
          maxLength={5}
          placeholder="A3K7Q"
          placeholderTextColor={colors.line}
          accessibilityLabel={t(S.live.code)}
          style={{
            borderWidth: 1.5,
            borderColor: ok ? colors.ochre : colors.line,
            borderRadius: 6,
            backgroundColor: colors.surface,
            color: colors.text,
            fontFamily: fonts.bodyBold,
            fontSize: 30,
            letterSpacing: 10,
            textAlign: 'center',
            writingDirection: 'ltr',
            paddingVertical: 14,
          }}
        />
        <Button label={t(S.live.join)} icon="vr" onPress={join} style={{ opacity: ok ? 1 : 0.45 }} />

        <Pressable accessibilityRole="button" onPress={() => router.push('/guide')} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1, marginTop: 18 })}>
          <Row style={{ gap: 10, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="group" size={20} color={colors.ochre} />
            <Txt variant="small" color={colors.ochre}>
              {t(S.live.guideLink)}
            </Txt>
            <Icon name={rtl ? 'forward' : 'back'} size={16} color={colors.ochre} />
          </Row>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
