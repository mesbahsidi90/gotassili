import { Image } from 'expo-image';
import { Linking, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BackButton } from '@/components/back-button';
import { card, Icon, PageHeader, Row, Txt } from '@/components/kit';
import { PHOTO_LIST } from '@/data/photos';
import { MAP } from '@/data/geo';
import { S } from '@/data/strings';
import { useI18n } from '@/i18n';
import { colors } from '@/theme';

/** Photo credits: every picture, its photographer, its free license and its source page. */
export default function Credits() {
  const { t, rtl, start } = useI18n();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ height: 56 }}>
        <BackButton style={{ position: 'absolute', top: 6 }} />
      </View>
      <ScrollView contentContainerStyle={{ padding: 22, paddingTop: 4, gap: 12, paddingBottom: 36 }}>
        <PageHeader eyebrow={t(S.credits.eyebrow)} title={t(S.credits.title)} />
        <Txt variant="small" color={colors.textSoft} style={{ marginBottom: 6, lineHeight: 22 }}>
          {t(S.credits.intro)}
        </Txt>
        {PHOTO_LIST.map((p) => (
          <Pressable
            key={p.file}
            accessibilityRole="link"
            onPress={() => Linking.openURL(p.page).catch(() => {})}
            style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>
            <Row style={[card, { gap: 12, alignItems: 'center', padding: 10 }]}>
              <Image source={p.src} contentFit="cover" style={{ width: 64, height: 64, borderRadius: 4 }} />
              <View style={[{ flex: 1, gap: 2 }, start]}>
                <Txt variant="heading" style={{ fontSize: 15, lineHeight: 22 }}>
                  {t(p.caption)}
                </Txt>
                <Txt variant="tiny" style={{ writingDirection: 'ltr' }}>
                  © {p.author} · {p.license}
                </Txt>
                <Txt variant="tiny" color={colors.muted} numberOfLines={1} style={{ writingDirection: 'ltr' }}>
                  Wikimedia Commons
                </Txt>
              </View>
              <Icon name={rtl ? 'forward' : 'back'} size={16} color={colors.muted} />
            </Row>
          </Pressable>
        ))}
        <Pressable
          accessibilityRole="link"
          onPress={() => Linking.openURL('https://s2maps.eu').catch(() => {})}
          style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>
          <Row style={[card, { gap: 12, alignItems: 'center', padding: 10 }]}>
            <Image source={MAP.src} contentFit="cover" style={{ width: 64, height: 64, borderRadius: 4 }} />
            <View style={[{ flex: 1, gap: 2 }, start]}>
              <Txt variant="heading" style={{ fontSize: 15, lineHeight: 22 }}>
                {t(S.map.title)}
              </Txt>
              <Txt variant="tiny" style={{ writingDirection: 'ltr' }}>
                {MAP.credit}
              </Txt>
            </View>
            <Icon name={rtl ? 'forward' : 'back'} size={16} color={colors.muted} />
          </Row>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
