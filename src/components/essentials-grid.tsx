import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SvgXml } from 'react-native-svg';

import { ESSENTIAL_ART } from '@/components/essential-art';
import { Row, Txt } from '@/components/kit';
import { useContent } from '@/content';
import { S } from '@/data/strings';
import { useI18n } from '@/i18n';
import { colors, fonts } from '@/theme';

/** The four essentials as illustrated cards, two per row, each opening its page. */
export function EssentialsGrid() {
  const { t } = useI18n();
  const { essentials } = useContent();
  return (
    <Row style={{ flexWrap: 'wrap', gap: 12 }}>
      {essentials.map((e, i) => (
        <Animated.View key={e.id} entering={FadeInDown.duration(450).delay(80 * i)} style={{ width: '48%', flexGrow: 1 }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t(e.title)}
            onPress={() => router.push({ pathname: '/essentials/[id]', params: { id: e.id } })}
            style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] })}>
            <View style={{ backgroundColor: colors.surface, borderRadius: 14, padding: 8, paddingBottom: 12, gap: 6, alignItems: 'center' }}>
              <SvgXml xml={ESSENTIAL_ART[e.id]} width="100%" height={undefined} style={{ aspectRatio: 300 / 240 }} />
              <Txt variant="heading" style={{ fontSize: 15, lineHeight: 22, textAlign: 'center' }} numberOfLines={2}>
                {t(e.title)}
              </Txt>
              <Txt style={{ fontFamily: fonts.bodySemi, fontSize: 12, lineHeight: 16, color: colors.ochre }}>{t(S.essentials.more)}</Txt>
            </View>
          </Pressable>
        </Animated.View>
      ))}
    </Row>
  );
}
