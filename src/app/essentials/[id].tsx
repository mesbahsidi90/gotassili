import { router, useLocalSearchParams } from 'expo-router';
import { Linking, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';

import { BackButton } from '@/components/back-button';
import { ESSENTIAL_ART } from '@/components/essential-art';
import { card, Icon, PageHeader, Row, Txt } from '@/components/kit';
import { useContent } from '@/content';
import { type EssentialLink } from '@/data/essentials';
import { S } from '@/data/strings';
import { useI18n } from '@/i18n';
import { colors, fonts } from '@/theme';

/** One essentials page: an illustration, then short sections with points and links to app screens. */
export default function EssentialPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, rtl, start } = useI18n();
  const { essentials } = useContent();
  const item = essentials.find((e) => e.id === id) ?? essentials[0];

  const follow = (link: EssentialLink) => {
    if (link.to.startsWith('https://')) Linking.openURL(link.to).catch(() => {});
    else if (link.to.startsWith('/')) router.push(link.to as never);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ height: 56 }}>
        <BackButton style={{ position: 'absolute', top: 6 }} />
      </View>
      <ScrollView contentContainerStyle={{ padding: 22, paddingTop: 4, gap: 14, paddingBottom: 40 }}>
        <View style={{ backgroundColor: colors.surface, borderRadius: 14, padding: 10 }}>
          <SvgXml xml={ESSENTIAL_ART[item.id]} width="100%" height={undefined} style={{ aspectRatio: 300 / 240 }} />
        </View>
        <PageHeader eyebrow={t(S.essentials.eyebrow)} title={t(item.title)} />
        <Txt variant="small" color={colors.textSoft}>
          {t(item.teaser)}
        </Txt>

        {item.sections.map((sec) => (
          <View key={sec.title.en} style={[card, { gap: 10 }]}>
            <Txt variant="heading" color={colors.ochre}>
              {t(sec.title)}
            </Txt>
            {sec.text ? (
              <Txt variant="body" style={{ lineHeight: 26 }}>
                {t(sec.text)}
              </Txt>
            ) : null}
            {sec.points?.map((p) => (
              <Row key={p.en} style={{ gap: 10, alignItems: 'flex-start' }}>
                <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: colors.ochre, marginTop: 10 }} />
                <Txt variant="body" style={[{ flex: 1, lineHeight: 26 }, start]}>
                  {t(p)}
                </Txt>
              </Row>
            ))}
            {sec.link ? (
              <Pressable accessibilityRole="link" onPress={() => follow(sec.link!)} style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}>
                <Row style={{ gap: 8, alignItems: 'center', backgroundColor: colors.sandBtn, borderRadius: 6, paddingVertical: 10, paddingHorizontal: 14, alignSelf: 'flex-start' }}>
                  <Txt style={{ fontFamily: fonts.bodyBold, fontSize: 15, color: colors.ink }}>{t(sec.link.label)}</Txt>
                  <Icon name={rtl ? 'forward' : 'back'} size={16} color={colors.ink} />
                </Row>
              </Pressable>
            ) : null}
          </View>
        ))}

        {item.note ? (
          <Row style={{ gap: 10, alignItems: 'flex-start', borderWidth: 1, borderColor: colors.line, borderRadius: 6, padding: 14 }}>
            <Icon name="info" size={20} color={colors.muted} />
            <Txt variant="small" color={colors.muted} style={[{ flex: 1, lineHeight: 22 }, start]}>
              {t(item.note)}
            </Txt>
          </Row>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
